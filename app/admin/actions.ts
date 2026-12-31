"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { PRIMARY_BAR_SLUG } from "@/lib/single-bar";

async function currentBar() {
  const supabase = createAdminClient();
  const { data: bar } = await supabase.from("bars").select("id,name,slug,currency,is_active,description,primary_color,address,phone,instagram_url,logo_path,cover_path").eq("slug", PRIMARY_BAR_SLUG).maybeSingle();
  if (!bar) redirect("/admin_auth/setup");
  return { supabase, bar };
}

function textValue(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export async function createUploadUrlAction(kind: "product" | "logo" | "cover") {
  const { supabase, bar } = await currentBar();
  if (kind !== "product" && kind !== "logo" && kind !== "cover") throw new Error("Tipo de imagen inválido.");
  const path = kind === "product"
    ? `${bar.id}/products/${crypto.randomUUID()}.webp`
    : `${bar.id}/brand/${kind}/${crypto.randomUUID()}.webp`;
  const { data, error } = await supabase.storage.from("bar-media").createSignedUploadUrl(path);
  if (error || !data) throw new Error("No pudimos preparar la subida de la imagen.");
  return { path, token: data.token };
}

export async function createBarAction(formData: FormData) {
  const supabase = createAdminClient();
  const name = textValue(formData, "name");
  if (name.length < 2 || name.length > 100) redirect("/admin_auth/setup?error=invalid");
  const { data: bar, error } = await supabase.from("bars").insert({ name, slug: PRIMARY_BAR_SLUG, created_by: null }).select("id").single();
  if (error || !bar) {
    console.error("Single establishment setup failed", { code: error?.code });
    redirect(`/admin_auth/setup?error=${error?.code === "23505" ? "exists" : "database"}`);
  }
  const { error: settingsError } = await supabase.from("menu_settings").insert({ bar_id: bar.id });
  if (settingsError) redirect("/admin_auth/setup?error=setup");
  revalidatePath("/admin_auth");
  revalidatePath("/");
  redirect("/admin_auth");
}

export async function saveCategoryAction(formData: FormData) {
  const { supabase, bar } = await currentBar();
  const id = textValue(formData, "id");
  const name = textValue(formData, "name");
  const description = textValue(formData, "description");
  const type = textValue(formData, "type");
  const displayOrder = Number(textValue(formData, "display_order") || 0);
  if (!name || (type !== "food" && type !== "drink") || !Number.isInteger(displayOrder)) redirect("/admin_auth/categories?error=invalid");
  const categoryType: "food" | "drink" = type === "food" ? "food" : "drink";
  const values = { bar_id: bar.id, name, description: description || null, type: categoryType, display_order: displayOrder, is_active: id ? formData.get("is_active") === "on" : true };
  const { error } = id ? await supabase.from("categories").update(values).eq("id", id).eq("bar_id", bar.id) : await supabase.from("categories").insert(values);
  if (error) redirect("/admin_auth/categories?error=save");
  revalidatePath("/admin_auth/categories");
  revalidatePath("/");
  redirect("/admin_auth/categories?saved=1");
}

export async function deleteCategoryAction(formData: FormData) {
  const { supabase, bar } = await currentBar();
  const id = textValue(formData, "id");
  const { error } = await supabase.from("categories").delete().eq("id", id).eq("bar_id", bar.id);
  if (error) redirect("/admin_auth/categories?error=in-use");
  revalidatePath("/admin_auth/categories");
  revalidatePath("/");
  redirect("/admin_auth/categories?saved=1");
}

export async function saveProductAction(formData: FormData) {
  const { supabase, bar } = await currentBar();
  const id = textValue(formData, "id");
  const name = textValue(formData, "name");
  const description = textValue(formData, "description");
  const categoryId = textValue(formData, "category_id");
  const price = Number(textValue(formData, "price"));
  const imagePath = textValue(formData, "image_path") || null;
  const displayOrder = Number(textValue(formData, "display_order") || 0);
  const badge = textValue(formData, "badge") || null;
  if (!name || !categoryId || !Number.isFinite(price) || price < 0 || !Number.isInteger(displayOrder)) redirect("/admin_auth/products?error=invalid");
  if (imagePath && !imagePath.startsWith(`${bar.id}/products/`)) redirect("/admin_auth/products?error=image");
  const values = { bar_id: bar.id, category_id: categoryId, name, description: description || null, price, image_path: imagePath, is_available: formData.get("is_available") === "on", is_featured: formData.get("is_featured") === "on", badge, display_order: displayOrder };
  let oldImage: string | null = null;
  if (id) {
    const { data: existing } = await supabase.from("products").select("image_path").eq("id", id).eq("bar_id", bar.id).maybeSingle();
    oldImage = existing?.image_path ?? null;
  }
  const { error } = id ? await supabase.from("products").update(values).eq("id", id).eq("bar_id", bar.id) : await supabase.from("products").insert(values);
  if (error) redirect("/admin_auth/products?error=save");
  if (oldImage && oldImage !== imagePath) await supabase.storage.from("bar-media").remove([oldImage]);
  revalidatePath("/admin_auth/products");
  revalidatePath("/admin_auth");
  revalidatePath("/");
  redirect("/admin_auth/products?saved=1");
}

export async function deleteProductAction(formData: FormData) {
  const { supabase, bar } = await currentBar();
  const id = textValue(formData, "id");
  const { data: existing } = await supabase.from("products").select("image_path").eq("id", id).eq("bar_id", bar.id).maybeSingle();
  const { error } = await supabase.from("products").delete().eq("id", id).eq("bar_id", bar.id);
  if (error) redirect("/admin_auth/products?error=delete");
  if (existing?.image_path) await supabase.storage.from("bar-media").remove([existing.image_path]);
  revalidatePath("/admin_auth/products");
  revalidatePath("/admin_auth");
  revalidatePath("/");
  redirect("/admin_auth/products?saved=1");
}

export async function saveSettingsAction(formData: FormData) {
  const { supabase, bar } = await currentBar();
  const primaryColor = textValue(formData, "primary_color");
  const currency = textValue(formData, "currency").toUpperCase();
  const instagramUrl = textValue(formData, "instagram_url");
  const fontStyle = textValue(formData, "font_style");
  if (!/^#[0-9A-Fa-f]{6}$/.test(primaryColor) || !/^[A-Z]{3}$/.test(currency) || (instagramUrl && !instagramUrl.startsWith("https://"))) redirect("/admin_auth/settings?error=invalid");
  if (fontStyle !== "editorial" && fontStyle !== "quiet") redirect("/admin_auth/settings?error=invalid");
  const { error } = await supabase.from("bars").update({ name: textValue(formData, "name"), description: textValue(formData, "description") || null, primary_color: primaryColor, currency, address: textValue(formData, "address") || null, phone: textValue(formData, "phone") || null, instagram_url: instagramUrl || null }).eq("id", bar.id);
  if (error) redirect("/admin_auth/settings?error=save");
  const { error: settingsError } = await supabase.from("menu_settings").update({ settings: { font_style: fontStyle } }).eq("bar_id", bar.id);
  if (settingsError) redirect("/admin_auth/settings?error=save");
  revalidatePath("/");
  revalidatePath("/admin_auth");
  redirect("/admin_auth/settings?saved=1");
}

export async function saveBarAssetAction(formData: FormData) {
  const { supabase, bar } = await currentBar();
  const kind = textValue(formData, "kind");
  const path = textValue(formData, "path");
  if ((kind !== "logo" && kind !== "cover") || !path.startsWith(`${bar.id}/brand/${kind}/`) || !path.endsWith(".webp")) redirect("/admin_auth/settings?error=image");
  const oldPath = kind === "logo"
    ? (await supabase.from("bars").select("logo_path").eq("id", bar.id).maybeSingle()).data?.logo_path ?? null
    : (await supabase.from("bars").select("cover_path").eq("id", bar.id).maybeSingle()).data?.cover_path ?? null;
  const { error } = kind === "logo"
    ? await supabase.from("bars").update({ logo_path: path }).eq("id", bar.id)
    : await supabase.from("bars").update({ cover_path: path }).eq("id", bar.id);
  if (error) redirect("/admin_auth/settings?error=save");
  if (oldPath && oldPath !== path) await supabase.storage.from("bar-media").remove([oldPath]);
  revalidatePath("/");
  revalidatePath("/admin_auth/settings");
  redirect("/admin_auth/settings?saved=1");
}
