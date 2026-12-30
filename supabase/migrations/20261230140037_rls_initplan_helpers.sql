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
