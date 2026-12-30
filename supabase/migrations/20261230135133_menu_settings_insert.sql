create policy settings_owner_add on public.menu_settings for insert to authenticated with check (
  private.has_bar_role(bar_id, array['owner']::public.member_role[])
);
