drop policy products_public_read on public.products;

create policy products_public_read on public.products for select to anon, authenticated using (
  exists (select 1 from public.bars b where b.id = bar_id and b.is_active)
  and exists (select 1 from public.categories c where c.id = category_id and c.is_active)
  or private.is_bar_member(bar_id)
);
