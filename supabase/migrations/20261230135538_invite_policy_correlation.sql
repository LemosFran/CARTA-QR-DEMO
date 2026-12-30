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
