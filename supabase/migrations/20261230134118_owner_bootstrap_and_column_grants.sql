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
