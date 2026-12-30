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
