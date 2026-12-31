# Inicializar Carta QR en Supabase

Este script instala las tablas, políticas RLS, funciones, trigger de perfiles y el bucket privado `bar-media` en un proyecto Supabase **nuevo y vacío**. Incluye una protección inicial: si ya encuentra tablas de Carta QR o ese bucket, aborta sin aplicar cambios.

## Cómo ejecutarlo

1. Abrí el proyecto Supabase que está conectado a Vercel.
2. Entrá a **SQL Editor → New query**.
3. Copiá el contenido completo del bloque SQL y pegalo en la consulta.
4. Tocá **Run** una sola vez.

No lo ejecutes en el proyecto donde el esquema de Carta QR ya está aplicado ni en una base con datos que quieras conservar. Si falla la verificación, no vuelvas a ejecutarlo: compartí el error para revisar el estado de la base.

Después de correrlo desde SQL Editor, seguí en el README el apartado **Registrar el bootstrap manual** antes de usar `supabase db push`, así el historial de migraciones queda sincronizado.

```sql
-- One-time bootstrap for a fresh Supabase project.
-- Generated from the ordered files in supabase/migrations/.
-- Run as one script in Supabase SQL Editor.

begin;

do $bootstrap_guard$
begin
  if to_regclass('public.bars') is not null
    or to_regclass('public.profiles') is not null
    or to_regclass('public.bar_members') is not null
    or to_regclass('public.categories') is not null
    or to_regclass('public.products') is not null
    or to_regclass('public.menu_settings') is not null
    or to_regclass('public.bar_invites') is not null
    or exists (select 1 from storage.buckets where id = 'bar-media') then
    raise exception 'Carta QR bootstrap aborted: this project already contains app tables or the bar-media bucket.';
  end if;
end;
$bootstrap_guard$;

-- Migration 20261230132934_initial_schema.sql
create extension if not exists pgcrypto with schema extensions;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to anon, authenticated;

create type public.member_role as enum ('owner', 'staff');
create type public.menu_type as enum ('food', 'drink');

create table public.bars (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' and char_length(slug) <= 80),
  description text check (char_length(description) <= 500),
  logo_path text,
  cover_path text,
  primary_color text not null default '#a6422b' check (primary_color ~ '^#[0-9A-Fa-f]{6}$'),
  currency text not null default 'ARS' check (currency ~ '^[A-Z]{3}$'),
  is_active boolean not null default true,
  address text check (char_length(address) <= 180),
  phone text check (char_length(phone) <= 40),
  instagram_url text check (instagram_url is null or instagram_url ~ '^https://'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text check (char_length(full_name) <= 120),
  avatar_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.bar_members (
  id uuid primary key default gen_random_uuid(),
  bar_id uuid not null references public.bars(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.member_role not null default 'staff',
  created_at timestamptz not null default now(),
  unique (bar_id, user_id)
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  bar_id uuid not null references public.bars(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  type public.menu_type not null,
  description text check (char_length(description) <= 180),
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, bar_id),
  unique (bar_id, type, name)
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  bar_id uuid not null references public.bars(id) on delete cascade,
  category_id uuid not null,
  name text not null check (char_length(name) between 1 and 100),
  description text check (char_length(description) <= 320),
  price numeric(12,2) not null check (price >= 0),
  image_path text,
  is_available boolean not null default true,
  is_featured boolean not null default false,
  badge text check (badge is null or badge in ('Nuevo', 'Favorito', 'Temporada')),
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (category_id, bar_id) references public.categories(id, bar_id) on delete restrict
);

create table public.menu_settings (
  id uuid primary key default gen_random_uuid(),
  bar_id uuid not null unique references public.bars(id) on delete cascade,
  settings jsonb not null default '{}'::jsonb check (jsonb_typeof(settings) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index bar_members_user_idx on public.bar_members(user_id, bar_id);
create index categories_bar_type_order_idx on public.categories(bar_id, type, display_order) where is_active;
create index products_bar_category_order_idx on public.products(bar_id, category_id, display_order) where is_available;

create or replace function private.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger bars_updated_at before update on public.bars for each row execute function private.set_updated_at();
create trigger profiles_updated_at before update on public.profiles for each row execute function private.set_updated_at();
create trigger categories_updated_at before update on public.categories for each row execute function private.set_updated_at();
create trigger products_updated_at before update on public.products for each row execute function private.set_updated_at();
create trigger menu_settings_updated_at before update on public.menu_settings for each row execute function private.set_updated_at();

create or replace function private.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, nullif(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;
revoke all on function private.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users for each row execute function private.handle_new_user();

create or replace function private.is_bar_member(p_bar_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.bar_members m
    where m.bar_id = p_bar_id and m.user_id = (select auth.uid())
  );
$$;

create or replace function private.has_bar_role(p_bar_id uuid, p_roles public.member_role[])
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.bar_members m
    where m.bar_id = p_bar_id and m.user_id = (select auth.uid()) and m.role = any(p_roles)
  );
$$;
revoke all on function private.is_bar_member(uuid) from public;
revoke all on function private.has_bar_role(uuid, public.member_role[]) from public;
grant execute on function private.is_bar_member(uuid), private.has_bar_role(uuid, public.member_role[]) to anon, authenticated;

create or replace function private.storage_bar_id(p_name text)
returns uuid language plpgsql immutable set search_path = '' as $$
declare
  folder text := (storage.foldername(p_name))[1];
begin
  if folder is null or folder !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    return null;
  end if;
  return folder::uuid;
end;
$$;
revoke all on function private.storage_bar_id(text) from public;
grant execute on function private.storage_bar_id(text) to anon, authenticated;

alter table public.bars enable row level security;
alter table public.profiles enable row level security;
alter table public.bar_members enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.menu_settings enable row level security;

grant select on public.bars, public.categories, public.products, public.menu_settings to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.bar_members, public.categories, public.products, public.menu_settings to authenticated;
grant update on public.bars to authenticated;

create or replace function public.create_bar_for_current_user(p_name text, p_slug text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  new_bar_id uuid;
  current_user_id uuid := (select auth.uid());
begin
  if current_user_id is null then raise exception 'authentication required' using errcode = '42501'; end if;
  if p_name is null or char_length(trim(p_name)) not between 2 and 100 then raise exception 'invalid establishment name'; end if;
  if p_slug is null or p_slug !~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' or char_length(p_slug) > 80 then raise exception 'invalid slug'; end if;
  insert into public.bars (name, slug) values (trim(p_name), p_slug) returning id into new_bar_id;
  insert into public.bar_members (bar_id, user_id, role) values (new_bar_id, current_user_id, 'owner');
  insert into public.menu_settings (bar_id) values (new_bar_id);
  return new_bar_id;
end;
$$;
revoke all on function public.create_bar_for_current_user(text, text) from public, anon;
grant execute on function public.create_bar_for_current_user(text, text) to authenticated;

create policy bars_public_read on public.bars for select to anon, authenticated using (is_active or private.is_bar_member(id));
create policy bars_owner_update on public.bars for update to authenticated using (private.has_bar_role(id, array['owner']::public.member_role[])) with check (private.has_bar_role(id, array['owner']::public.member_role[]));

create policy profiles_read_self on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy profiles_update_self on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy members_read_own_bar on public.bar_members for select to authenticated using (user_id = (select auth.uid()) or private.has_bar_role(bar_id, array['owner']::public.member_role[]));
create policy members_owner_add on public.bar_members for insert to authenticated with check (private.has_bar_role(bar_id, array['owner']::public.member_role[]));
create policy members_owner_update on public.bar_members for update to authenticated using (private.has_bar_role(bar_id, array['owner']::public.member_role[])) with check (private.has_bar_role(bar_id, array['owner']::public.member_role[]));
create policy members_owner_remove on public.bar_members for delete to authenticated using (private.has_bar_role(bar_id, array['owner']::public.member_role[]));

create policy categories_public_read on public.categories for select to anon, authenticated using (
  is_active and exists (select 1 from public.bars b where b.id = bar_id and b.is_active)
  or private.is_bar_member(bar_id)
);
create policy categories_owner_add on public.categories for insert to authenticated with check (private.has_bar_role(bar_id, array['owner']::public.member_role[]));
create policy categories_owner_update on public.categories for update to authenticated using (private.has_bar_role(bar_id, array['owner']::public.member_role[])) with check (private.has_bar_role(bar_id, array['owner']::public.member_role[]));
create policy categories_owner_remove on public.categories for delete to authenticated using (private.has_bar_role(bar_id, array['owner']::public.member_role[]));

create policy products_public_read on public.products for select to anon, authenticated using (
  (is_available and exists (select 1 from public.bars b where b.id = bar_id and b.is_active)
    and exists (select 1 from public.categories c where c.id = category_id and c.is_active))
  or private.is_bar_member(bar_id)
);
create policy products_member_add on public.products for insert to authenticated with check (private.has_bar_role(bar_id, array['owner','staff']::public.member_role[]));
create policy products_member_update on public.products for update to authenticated using (private.has_bar_role(bar_id, array['owner','staff']::public.member_role[])) with check (private.has_bar_role(bar_id, array['owner','staff']::public.member_role[]));
create policy products_member_remove on public.products for delete to authenticated using (private.has_bar_role(bar_id, array['owner','staff']::public.member_role[]));

create policy settings_public_read on public.menu_settings for select to anon, authenticated using (exists (select 1 from public.bars b where b.id = bar_id and b.is_active) or private.is_bar_member(bar_id));
create policy settings_owner_update on public.menu_settings for update to authenticated using (private.has_bar_role(bar_id, array['owner']::public.member_role[])) with check (private.has_bar_role(bar_id, array['owner']::public.member_role[]));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('bar-media', 'bar-media', false, 5242880, array['image/jpeg','image/png','image/webp','image/avif']);

create policy bar_media_public_read on storage.objects for select to anon, authenticated using (
  bucket_id = 'bar-media' and (
    private.is_bar_member(private.storage_bar_id(name))
    or exists (
      select 1 from public.bars b
      where b.id = private.storage_bar_id(name) and b.is_active
    )
  )
);
create policy bar_media_member_upload on storage.objects for insert to authenticated with check (
  bucket_id = 'bar-media'
  and private.has_bar_role(private.storage_bar_id(name), array['owner','staff']::public.member_role[])
  and (storage.foldername(name))[2] = 'products'
);
create policy bar_media_owner_brand_upload on storage.objects for insert to authenticated with check (
  bucket_id = 'bar-media'
  and private.has_bar_role(private.storage_bar_id(name), array['owner']::public.member_role[])
  and (storage.foldername(name))[2] = 'brand'
);
create policy bar_media_member_product_update on storage.objects for update to authenticated using (
  bucket_id = 'bar-media' and (storage.foldername(name))[2] = 'products'
  and private.has_bar_role(private.storage_bar_id(name), array['owner','staff']::public.member_role[])
) with check (
  bucket_id = 'bar-media' and (storage.foldername(name))[2] = 'products'
  and private.has_bar_role(private.storage_bar_id(name), array['owner','staff']::public.member_role[])
);
create policy bar_media_owner_brand_update on storage.objects for update to authenticated using (
  bucket_id = 'bar-media' and (storage.foldername(name))[2] = 'brand'
  and private.has_bar_role(private.storage_bar_id(name), array['owner']::public.member_role[])
) with check (
  bucket_id = 'bar-media' and (storage.foldername(name))[2] = 'brand'
  and private.has_bar_role(private.storage_bar_id(name), array['owner']::public.member_role[])
);
create policy bar_media_member_product_delete on storage.objects for delete to authenticated using (
  bucket_id = 'bar-media' and (storage.foldername(name))[2] = 'products'
  and private.has_bar_role(private.storage_bar_id(name), array['owner','staff']::public.member_role[])
);
create policy bar_media_owner_brand_delete on storage.objects for delete to authenticated using (
  bucket_id = 'bar-media' and (storage.foldername(name))[2] = 'brand'
  and private.has_bar_role(private.storage_bar_id(name), array['owner']::public.member_role[])
);

-- Migration 20261230133903_public_stock_status.sql
drop policy products_public_read on public.products;

create policy products_public_read on public.products for select to anon, authenticated using (
  exists (select 1 from public.bars b where b.id = bar_id and b.is_active)
  and exists (select 1 from public.categories c where c.id = category_id and c.is_active)
  or private.is_bar_member(bar_id)
);

-- Migration 20261230134118_owner_bootstrap_and_column_grants.sql
alter table public.bars add column created_by uuid references auth.users(id) on delete restrict;
alter table public.bars alter column created_by set not null;
drop function public.create_bar_for_current_user(text, text);

revoke select on public.bars from anon, authenticated;
grant select (id,name,slug,description,logo_path,cover_path,primary_color,currency,is_active,address,phone,instagram_url,created_at,updated_at) on public.bars to anon, authenticated;
revoke update on public.bars from authenticated;
grant update (name,description,logo_path,cover_path,primary_color,currency,is_active,address,phone,instagram_url) on public.bars to authenticated;
grant insert on public.bars to authenticated;

create policy bars_owner_create on public.bars for insert to authenticated with check (created_by = (select auth.uid()));

create or replace function private.is_bar_creator(p_bar_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.bars b where b.id = p_bar_id and b.created_by = (select auth.uid()));
$$;
revoke all on function private.is_bar_creator(uuid) from public;
grant execute on function private.is_bar_creator(uuid) to authenticated;

drop policy members_owner_add on public.bar_members;
create policy members_owner_add on public.bar_members for insert to authenticated with check (
  private.has_bar_role(bar_id, array['owner']::public.member_role[])
  or (user_id = (select auth.uid()) and role = 'owner' and private.is_bar_creator(bar_id))
);

create index products_category_bar_order_idx on public.products(category_id, bar_id, display_order);
create index products_public_menu_idx on public.products(bar_id, category_id, display_order);

-- Migration 20261230134651_staff_invites.sql
create table public.bar_invites (
  id uuid primary key default gen_random_uuid(),
  bar_id uuid not null references public.bars(id) on delete cascade,
  email text not null check (char_length(email) <= 254 and email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  role public.member_role not null default 'staff' check (role = 'staff'),
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days',
  accepted_at timestamptz
);
create unique index bar_invites_pending_email_idx on public.bar_invites(bar_id, lower(email)) where accepted_at is null;
create index bar_invites_bar_created_idx on public.bar_invites(bar_id, created_at desc);
alter table public.bar_invites enable row level security;
grant select, insert, update (accepted_at), delete on public.bar_invites to authenticated;

create policy bar_invites_owner_read on public.bar_invites for select to authenticated using (private.has_bar_role(bar_id, array['owner']::public.member_role[]));
create policy bar_invites_recipient_read on public.bar_invites for select to authenticated using (
  lower(email) = lower((select auth.jwt() ->> 'email')) and accepted_at is null and expires_at > now()
);
create policy bar_invites_owner_add on public.bar_invites for insert to authenticated with check (
  private.has_bar_role(bar_id, array['owner']::public.member_role[]) and created_by = (select auth.uid()) and role = 'staff'
);
create policy bar_invites_owner_remove on public.bar_invites for delete to authenticated using (private.has_bar_role(bar_id, array['owner']::public.member_role[]));
create policy bar_invites_recipient_accept on public.bar_invites for update to authenticated using (
  lower(email) = lower((select auth.jwt() ->> 'email')) and accepted_at is null and expires_at > now()
) with check (
  lower(email) = lower((select auth.jwt() ->> 'email')) and accepted_at is not null and expires_at > now()
);

drop policy members_owner_add on public.bar_members;
create policy members_owner_add on public.bar_members for insert to authenticated with check (
  private.has_bar_role(bar_id, array['owner']::public.member_role[])
  or (
    user_id = (select auth.uid()) and role = 'staff'
    and exists (
      select 1 from public.bar_invites i
      where i.bar_id = bar_id and lower(i.email) = lower((select auth.jwt() ->> 'email'))
        and i.role = 'staff' and i.accepted_at is null and i.expires_at > now()
    )
  )
  or (user_id = (select auth.uid()) and role = 'owner' and private.is_bar_creator(bar_id))
);

create policy profiles_owner_read_members on public.profiles for select to authenticated using (
  exists (
    select 1 from public.bar_members m
    where m.user_id = profiles.id and private.has_bar_role(m.bar_id, array['owner']::public.member_role[])
  )
);

-- Migration 20261230135133_menu_settings_insert.sql
create policy settings_owner_add on public.menu_settings for insert to authenticated with check (
  private.has_bar_role(bar_id, array['owner']::public.member_role[])
);

-- Migration 20261230135538_invite_policy_correlation.sql
drop policy members_owner_add on public.bar_members;
create policy members_owner_add on public.bar_members for insert to authenticated with check (
  private.has_bar_role(bar_id, array['owner']::public.member_role[])
  or (
    user_id = (select auth.uid()) and role = 'staff'
    and exists (
      select 1 from public.bar_invites i
      where i.bar_id = bar_members.bar_id and lower(i.email) = lower((select auth.jwt() ->> 'email'))
        and i.role = 'staff' and i.accepted_at is null and i.expires_at > now()
    )
  )
  or (user_id = (select auth.uid()) and role = 'owner' and private.is_bar_creator(bar_id))
);

drop policy bar_invites_owner_read on public.bar_invites;
drop policy bar_invites_recipient_read on public.bar_invites;
create policy bar_invites_read on public.bar_invites for select to authenticated using (
  private.has_bar_role(bar_id, array['owner']::public.member_role[])
  or (lower(email) = lower((select auth.jwt() ->> 'email')) and accepted_at is null and expires_at > now())
);

drop policy profiles_read_self on public.profiles;
drop policy profiles_owner_read_members on public.profiles;
create policy profiles_read_authorized on public.profiles for select to authenticated using (
  id = (select auth.uid())
  or exists (
    select 1 from public.bar_members m
    where m.user_id = profiles.id and private.has_bar_role(m.bar_id, array['owner']::public.member_role[])
  )
);

create index bars_created_by_idx on public.bars(created_by);
create index bar_invites_created_by_idx on public.bar_invites(created_by);

-- Migration 20261230140037_rls_initplan_helpers.sql
create or replace function private.current_user_email()
returns text language sql stable set search_path = '' as $$
  select auth.jwt() ->> 'email';
$$;
revoke all on function private.current_user_email() from public, anon;
grant execute on function private.current_user_email() to authenticated;

drop policy members_owner_add on public.bar_members;
create policy members_owner_add on public.bar_members for insert to authenticated with check (
  (select private.has_bar_role(bar_members.bar_id, array['owner']::public.member_role[]))
  or (
    bar_members.user_id = (select auth.uid()) and bar_members.role = 'staff'
    and exists (
      select 1 from public.bar_invites i
      where i.bar_id = bar_members.bar_id and lower(i.email) = lower((select private.current_user_email()))
        and i.role = 'staff' and i.accepted_at is null and i.expires_at > now()
    )
  )
  or (bar_members.user_id = (select auth.uid()) and bar_members.role = 'owner' and (select private.is_bar_creator(bar_members.bar_id)))
);

drop policy bar_invites_read on public.bar_invites;
create policy bar_invites_read on public.bar_invites for select to authenticated using (
  (select private.has_bar_role(bar_invites.bar_id, array['owner']::public.member_role[]))
  or (lower(bar_invites.email) = lower((select private.current_user_email())) and bar_invites.accepted_at is null and bar_invites.expires_at > now())
);

drop policy bar_invites_recipient_accept on public.bar_invites;
create policy bar_invites_recipient_accept on public.bar_invites for update to authenticated using (
  lower(bar_invites.email) = lower((select private.current_user_email())) and bar_invites.accepted_at is null and bar_invites.expires_at > now()
) with check (
  lower(bar_invites.email) = lower((select private.current_user_email())) and bar_invites.accepted_at is not null and bar_invites.expires_at > now()
);

alter table public.bars alter column created_by drop not null;

do $bootstrap_verify$
begin
  if exists (
    select 1
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relname = any(array['bars','profiles','bar_members','categories','products','menu_settings','bar_invites'])
      and c.relkind = 'r'
      and not c.relrowsecurity
  ) then
    raise exception 'Carta QR bootstrap verification failed: a public app table does not have RLS enabled.';
  end if;

  if not exists (select 1 from storage.buckets where id = 'bar-media' and public = false) then
    raise exception 'Carta QR bootstrap verification failed: bar-media is missing or public.';
  end if;
end;
$bootstrap_verify$;

commit;

```
