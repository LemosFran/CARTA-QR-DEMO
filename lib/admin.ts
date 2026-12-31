import { createAdminClient } from "@/lib/supabase/admin";
import { PRIMARY_BAR_SLUG } from "@/lib/single-bar";
import { placeholderMenu } from "@/lib/placeholder-menu";

export async function getAdminContext() {
  const supabase = createAdminClient();
  const { data: initialBar, error } = await supabase.from("bars").select("id,name,slug,currency,is_active,description,primary_color,address,phone,instagram_url,logo_path,cover_path").eq("slug", PRIMARY_BAR_SLUG).maybeSingle();
  if (error) throw new Error("No pudimos conectar con la carta en Supabase.");
  let bar = initialBar;

  if (!bar) {
    const { error: createError } = await supabase.from("bars").insert({
      name: placeholderMenu.bar.name,
      slug: PRIMARY_BAR_SLUG,
      description: placeholderMenu.bar.description,
      primary_color: placeholderMenu.bar.primary_color,
      currency: placeholderMenu.bar.currency,
      created_by: null,
    });
    if (createError && createError.code !== "23505") {
      throw new Error("No pudimos preparar la carta de ejemplo en Supabase.");
    }

    const result = await supabase.from("bars").select("id,name,slug,currency,is_active,description,primary_color,address,phone,instagram_url,logo_path,cover_path").eq("slug", PRIMARY_BAR_SLUG).single();
    if (result.error || !result.data) throw new Error("No pudimos cargar la carta de ejemplo.");
    bar = result.data;
  }

  const { error: settingsError } = await supabase.from("menu_settings").upsert({
    bar_id: bar.id,
    settings: { font_style: placeholderMenu.fontStyle },
  }, { onConflict: "bar_id", ignoreDuplicates: true });
  if (settingsError) throw new Error("No pudimos preparar los ajustes de la carta.");

  const { data: existingCategories, error: categoriesError } = await supabase.from("categories").select("id,name,type").eq("bar_id", bar.id);
  if (categoriesError) throw new Error("No pudimos cargar las categorías de la carta.");
  let categories = existingCategories ?? [];
  if (categories.length === 0) {
    const { error: seedCategoriesError } = await supabase.from("categories").upsert(placeholderMenu.categories.map((category) => ({
      bar_id: bar.id,
      name: category.name,
      type: category.type,
      description: category.description,
      display_order: category.display_order,
      is_active: true,
    })), { onConflict: "bar_id,type,name", ignoreDuplicates: true });
    if (seedCategoriesError) throw new Error("No pudimos preparar las categorías de ejemplo.");
    const { data, error: recheckCategoriesError } = await supabase.from("categories").select("id,name,type").eq("bar_id", bar.id);
    if (recheckCategoriesError) throw new Error("No pudimos cargar las categorías de ejemplo.");
    categories = data ?? [];
  }

  const { count: productCount, error: productsCountError } = await supabase.from("products").select("id", { count: "exact", head: true }).eq("bar_id", bar.id);
  if (productsCountError) throw new Error("No pudimos consultar los productos de la carta.");
  if (productCount === 0) {
    const categoryIds = new Map(categories.map((category) => [`${category.type}:${category.name}`, category.id]));
    let seedIndex = 101;
    const products = placeholderMenu.categories.flatMap((category) => category.products.map((product) => {
      const categoryId = categoryIds.get(`${category.type}:${category.name}`);
      if (!categoryId) throw new Error("No pudimos relacionar los productos con sus categorías.");
      return {
        id: `00000000-0000-4000-8000-${String(seedIndex++).padStart(12, "0")}`,
        bar_id: bar.id,
        category_id: categoryId,
        name: product.name,
        description: product.description,
        price: product.price,
        image_path: product.image_url,
        is_available: product.is_available,
        is_featured: product.is_featured,
        badge: product.badge,
        display_order: product.display_order,
      };
    }));
    const { error: seedProductsError } = await supabase.from("products").upsert(products, { onConflict: "id", ignoreDuplicates: true });
    if (seedProductsError) throw new Error("No pudimos preparar los productos de ejemplo.");
  }

  return { supabase, bar };
}
