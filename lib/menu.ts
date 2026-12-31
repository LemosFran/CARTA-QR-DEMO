import { cache } from "react";
import type { Bar, Category, Product, PublicMenu } from "@/lib/types";
import { createClient } from "@/lib/supabase/server";
export { formatPrice } from "@/lib/format-price";

export const getPublicMenu = cache(async (slug: string): Promise<PublicMenu | null> => {
  const supabase = await createClient();
  const { data: barData, error: barError } = await supabase.from("bars").select("id,name,slug,description,logo_path,cover_path,primary_color,currency,is_active,address,phone,instagram_url,created_at,updated_at").eq("slug", slug).eq("is_active", true).maybeSingle();
  if (barError) throw new Error("No pudimos conectar con la carta.");
  if (!barData) return null;

  const { data: categoryData, error: categoryError } = await supabase.from("categories").select("id,name,type,description,display_order,is_active").eq("bar_id", barData.id).eq("is_active", true).order("display_order");
  if (categoryError) throw new Error("No se pudo cargar la carta.");

  const { data: productData, error: productError } = await supabase.from("products").select("id,category_id,name,description,price,image_path,is_available,is_featured,badge,display_order").eq("bar_id", barData.id).order("display_order");
  if (productError) throw new Error("No se pudo cargar la carta.");

  const { data: settingsData, error: settingsError } = await supabase.from("menu_settings").select("settings").eq("bar_id", barData.id).maybeSingle();
  if (settingsError) throw new Error("No se pudo cargar la carta.");

  const paths = [barData.logo_path, barData.cover_path, ...(productData ?? []).map((item) => item.image_path)]
    .filter((path): path is string => typeof path === "string" && !path.startsWith("https://images.unsplash.com/"));
  const signed = await Promise.all(paths.map(async (path) => {
    const { data } = await supabase.storage.from("bar-media").createSignedUrl(path, 60 * 30);
    return [path, data?.signedUrl ?? null] as const;
  }));
  const signedUrls = new Map(signed);
  const products = (productData ?? []).map((product) => ({
    ...product,
    image_url: product.image_path
      ? product.image_path.startsWith("https://images.unsplash.com/")
        ? product.image_path
        : signedUrls.get(product.image_path) ?? null
      : null,
  })) as Product[];
  const categories = (categoryData ?? []).map((category) => ({
    ...(category as Category),
    products: products.filter((product) => product.category_id === category.id),
  }));
  const bar: Bar = { ...barData, logo_url: barData.logo_path ? signedUrls.get(barData.logo_path) ?? null : null, cover_url: barData.cover_path ? signedUrls.get(barData.cover_path) ?? null : null } as Bar;
  const rawSettings = settingsData?.settings;
  const fontStyle = rawSettings && typeof rawSettings === "object" && !Array.isArray(rawSettings) && rawSettings.font_style === "quiet" ? "quiet" : "editorial";
  return { bar, categories, fontStyle };
});
