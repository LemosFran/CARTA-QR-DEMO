"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSiteUrl } from "@/lib/site-url";
import { PRIMARY_BAR_SLUG } from "@/lib/single-bar";

async function currentMember() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: bar } = await supabase.from("bars").select("id,name,slug,currency,is_active,description,primary_color,address,phone,instagram_url,logo_path,cover_path").eq("slug", PRIMARY_BAR_SLUG).maybeSingle();
  if (!bar) redirect("/admin/setup");
  const { data: member } = await supabase.from("bar_members").select("role").eq("bar_id", bar.id).eq("user_id", user.id).maybeSingle();
  if (!member) redirect("/admin/setup?error=member");
  return { supabase, user, bar, role: member.role as "owner" | "staff" };
}

function textValue(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export async function signInAction(formData: FormData) {
  const supabase = await createClient();
  const email = textValue(formData, "email");
  const password = textValue(formData, "password");
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect("/admin/login?error=credentials");
  redirect("/admin");
}

export async function requestPasswordResetAction(formData: FormData) {
  const supabase = await createClient();
  const email = textValue(formData, "email").toLowerCase();
  if (!email) redirect("/admin/recovery?error=invalid");
  const siteUrl = getSiteUrl();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl}/auth/callback?next=%2Fadmin%2Freset-password`,
  });
  if (error) {
    console.error("Supabase password reset request failed", { code: error.code, status: error.status });
    redirect(`/admin/recovery?error=${error.status === 429 ? "rate-limit" : "send"}`);
  }
  redirect("/admin/recovery?sent=1");
}

export async function updatePasswordAction(formData: FormData) {
  const password = textValue(formData, "password");
  const confirmation = textValue(formData, "password_confirmation");
  if (password.length < 10 || password !== confirmation) redirect("/admin/reset-password?error=invalid");
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login?error=recovery");
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    console.error("Supabase password update failed", { code: error.code });
    redirect("/admin/reset-password?error=save");
  }
  redirect("/admin");
}

export async function signUpAction(formData: FormData) {
  const supabase = await createClient();
  const email = textValue(formData, "email");
  const password = textValue(formData, "password");
  const fullName = textValue(formData, "full_name");
  if (password.length < 10 || fullName.length < 2) redirect("/admin/login?error=signup");
  const siteUrl = getSiteUrl();
  const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: fullName }, emailRedirectTo: `${siteUrl}/auth/callback` } });
  if (error) {
    console.error("Supabase sign-up failed", { code: error.code, status: error.status });
    if (error.code === "over_email_send_rate_limit" || error.status === 429) {
      redirect("/admin/login?error=signup-rate-limit");
    }
    redirect("/admin/login?error=signup");
  }
  if (!data.session) redirect("/admin/login?check-email=1");
  redirect("/admin/setup");
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export async function createBarAction(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const name = textValue(formData, "name");
  if (name.length < 2 || name.length > 100) redirect("/admin/setup?error=invalid");
  const { data: bar, error } = await supabase.from("bars").insert({ name, slug: PRIMARY_BAR_SLUG, created_by: user.id }).select("id").single();
  if (error || !bar) {
    console.error("Single establishment setup failed", { code: error?.code });
    redirect(`/admin/setup?error=${error?.code === "23505" ? "exists" : "database"}`);
  }
  const { error: membershipError } = await supabase.from("bar_members").insert({ bar_id: bar.id, user_id: user.id, role: "owner" });
  if (membershipError) redirect("/admin/setup?error=setup");
  const { error: settingsError } = await supabase.from("menu_settings").insert({ bar_id: bar.id });
  if (settingsError) redirect("/admin/setup?error=setup");
  revalidatePath("/admin");
  revalidatePath("/");
  redirect("/admin");
}

export async function saveCategoryAction(formData: FormData) {
  const { supabase, bar, role } = await currentMember();
  if (role !== "owner") redirect("/admin/categories?error=permission");
  const id = textValue(formData, "id");
  const name = textValue(formData, "name");
  const description = textValue(formData, "description");
  const type = textValue(formData, "type");
  const displayOrder = Number(textValue(formData, "display_order") || 0);
  if (!name || (type !== "food" && type !== "drink") || !Number.isInteger(displayOrder)) redirect("/admin/categories?error=invalid");
  const categoryType: "food" | "drink" = type === "food" ? "food" : "drink";
  const values = { bar_id: bar.id, name, description: description || null, type: categoryType, display_order: displayOrder, is_active: id ? formData.get("is_active") === "on" : true };
  const { error } = id ? await supabase.from("categories").update(values).eq("id", id).eq("bar_id", bar.id) : await supabase.from("categories").insert(values);
  if (error) redirect("/admin/categories?error=save");
  revalidatePath("/admin/categories");
  revalidatePath("/");
  redirect("/admin/categories?saved=1");
}

export async function deleteCategoryAction(formData: FormData) {
  const { supabase, bar, role } = await currentMember();
  if (role !== "owner") redirect("/admin/categories?error=permission");
  const id = textValue(formData, "id");
  const { error } = await supabase.from("categories").delete().eq("id", id).eq("bar_id", bar.id);
  if (error) redirect("/admin/categories?error=in-use");
  revalidatePath("/admin/categories");
  revalidatePath("/");
  redirect("/admin/categories?saved=1");
}

export async function saveProductAction(formData: FormData) {
  const { supabase, bar } = await currentMember();
  const id = textValue(formData, "id");
  const name = textValue(formData, "name");
  const description = textValue(formData, "description");
  const categoryId = textValue(formData, "category_id");
  const price = Number(textValue(formData, "price"));
  const imagePath = textValue(formData, "image_path") || null;
  const displayOrder = Number(textValue(formData, "display_order") || 0);
  const badge = textValue(formData, "badge") || null;
  if (!name || !categoryId || !Number.isFinite(price) || price < 0 || !Number.isInteger(displayOrder)) redirect("/admin/products?error=invalid");
  if (imagePath && !imagePath.startsWith(`${bar.id}/products/`)) redirect("/admin/products?error=image");
  const values = { bar_id: bar.id, category_id: categoryId, name, description: description || null, price, image_path: imagePath, is_available: formData.get("is_available") === "on", is_featured: formData.get("is_featured") === "on", badge, display_order: displayOrder };
  let oldImage: string | null = null;
  if (id) {
    const { data: existing } = await supabase.from("products").select("image_path").eq("id", id).eq("bar_id", bar.id).maybeSingle();
    oldImage = existing?.image_path ?? null;
  }
  const { error } = id ? await supabase.from("products").update(values).eq("id", id).eq("bar_id", bar.id) : await supabase.from("products").insert(values);
  if (error) redirect("/admin/products?error=save");
  if (oldImage && oldImage !== imagePath) await supabase.storage.from("bar-media").remove([oldImage]);
  revalidatePath("/admin/products");
  revalidatePath("/admin");
  revalidatePath("/");
  redirect("/admin/products?saved=1");
}

export async function deleteProductAction(formData: FormData) {
  const { supabase, bar } = await currentMember();
  const id = textValue(formData, "id");
  const { data: existing } = await supabase.from("products").select("image_path").eq("id", id).eq("bar_id", bar.id).maybeSingle();
  const { error } = await supabase.from("products").delete().eq("id", id).eq("bar_id", bar.id);
  if (error) redirect("/admin/products?error=delete");
  if (existing?.image_path) await supabase.storage.from("bar-media").remove([existing.image_path]);
  revalidatePath("/admin/products");
  revalidatePath("/admin");
  revalidatePath("/");
  redirect("/admin/products?saved=1");
}

export async function saveSettingsAction(formData: FormData) {
  const { supabase, bar, role } = await currentMember();
  if (role !== "owner") redirect("/admin/settings?error=permission");
  const primaryColor = textValue(formData, "primary_color");
  const currency = textValue(formData, "currency").toUpperCase();
  const instagramUrl = textValue(formData, "instagram_url");
  const fontStyle = textValue(formData, "font_style");
  if (!/^#[0-9A-Fa-f]{6}$/.test(primaryColor) || !/^[A-Z]{3}$/.test(currency) || (instagramUrl && !instagramUrl.startsWith("https://"))) redirect("/admin/settings?error=invalid");
  if (fontStyle !== "editorial" && fontStyle !== "quiet") redirect("/admin/settings?error=invalid");
  const { error } = await supabase.from("bars").update({ name: textValue(formData, "name"), description: textValue(formData, "description") || null, primary_color: primaryColor, currency, address: textValue(formData, "address") || null, phone: textValue(formData, "phone") || null, instagram_url: instagramUrl || null }).eq("id", bar.id);
  if (error) redirect("/admin/settings?error=save");
  const { error: settingsError } = await supabase.from("menu_settings").update({ settings: { font_style: fontStyle } }).eq("bar_id", bar.id);
  if (settingsError) redirect("/admin/settings?error=save");
  revalidatePath("/");
  revalidatePath("/admin");
  redirect("/admin/settings?saved=1");
}

export async function saveBarAssetAction(formData: FormData) {
  const { supabase, bar, role } = await currentMember();
  if (role !== "owner") redirect("/admin/settings?error=permission");
  const kind = textValue(formData, "kind");
  const path = textValue(formData, "path");
  if ((kind !== "logo" && kind !== "cover") || !path.startsWith(`${bar.id}/brand/${kind}/`) || !path.endsWith(".webp")) redirect("/admin/settings?error=image");
  const oldPath = kind === "logo"
    ? (await supabase.from("bars").select("logo_path").eq("id", bar.id).maybeSingle()).data?.logo_path ?? null
    : (await supabase.from("bars").select("cover_path").eq("id", bar.id).maybeSingle()).data?.cover_path ?? null;
  const { error } = kind === "logo"
    ? await supabase.from("bars").update({ logo_path: path }).eq("id", bar.id)
    : await supabase.from("bars").update({ cover_path: path }).eq("id", bar.id);
  if (error) redirect("/admin/settings?error=save");
  if (oldPath && oldPath !== path) await supabase.storage.from("bar-media").remove([oldPath]);
  revalidatePath("/");
  revalidatePath("/admin/settings");
  redirect("/admin/settings?saved=1");
}

export async function createInviteAction(formData: FormData) {
  const { supabase, bar, user, role } = await currentMember();
  if (role !== "owner") redirect("/admin/team?error=permission");
  const email = textValue(formData, "email").toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 254) redirect("/admin/team?error=email");
  const { data: previousInvite } = await supabase.from("bar_invites").select("id,expires_at").eq("bar_id", bar.id).eq("email", email).is("accepted_at", null).maybeSingle();
  if (previousInvite && new Date(previousInvite.expires_at).getTime() <= Date.now()) await supabase.from("bar_invites").delete().eq("id", previousInvite.id);
  else if (previousInvite) redirect("/admin/team?error=duplicate");
  const { data: invite, error: insertError } = await supabase.from("bar_invites").insert({ bar_id: bar.id, email, role: "staff", created_by: user.id }).select("id").single();
  if (insertError || !invite) redirect("/admin/team?error=duplicate");
  const siteUrl = getSiteUrl();
  const { error: emailError } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true, emailRedirectTo: `${siteUrl}/auth/callback` } });
  if (emailError) {
    await supabase.from("bar_invites").delete().eq("id", invite.id);
    redirect("/admin/team?error=send");
  }
  revalidatePath("/admin/team");
  redirect("/admin/team?sent=1");
}

export async function removeInviteAction(formData: FormData) {
  const { supabase, role } = await currentMember();
  if (role !== "owner") redirect("/admin/team?error=permission");
  const id = textValue(formData, "id");
  const { error } = await supabase.from("bar_invites").delete().eq("id", id);
  if (error) redirect("/admin/team?error=remove");
  revalidatePath("/admin/team");
  redirect("/admin/team?saved=1");
}

export async function changeMemberRoleAction(formData: FormData) {
  const { supabase, bar, role } = await currentMember();
  if (role !== "owner") redirect("/admin/team?error=permission");
  const id = textValue(formData, "id");
  const newRole = textValue(formData, "role");
  if (newRole !== "owner" && newRole !== "staff") redirect("/admin/team?error=role");
  const { error } = await supabase.from("bar_members").update({ role: newRole }).eq("id", id).eq("bar_id", bar.id);
  if (error) redirect("/admin/team?error=role");
  revalidatePath("/admin/team");
  revalidatePath("/admin");
  redirect("/admin/team?saved=1");
}

export async function removeMemberAction(formData: FormData) {
  const { supabase, bar, user, role } = await currentMember();
  if (role !== "owner") redirect("/admin/team?error=permission");
  const id = textValue(formData, "id");
  const { data: member } = await supabase.from("bar_members").select("user_id,role").eq("id", id).eq("bar_id", bar.id).maybeSingle();
  if (!member || member.role !== "staff" || member.user_id === user.id) redirect("/admin/team?error=owner");
  const { error } = await supabase.from("bar_members").delete().eq("id", id).eq("bar_id", bar.id);
  if (error) redirect("/admin/team?error=remove");
  revalidatePath("/admin/team");
  redirect("/admin/team?saved=1");
}

export async function acceptInvitesAction() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) redirect("/admin/login");
  const { data: invites } = await supabase.from("bar_invites").select("id,bar_id,role").eq("email", user.email.toLowerCase()).is("accepted_at", null).gt("expires_at", new Date().toISOString());
  if (!invites?.length) redirect("/admin");
  for (const invite of invites) {
    const { error: membershipError } = await supabase.from("bar_members").insert({ bar_id: invite.bar_id, user_id: user.id, role: invite.role });
    if (membershipError && membershipError.code !== "23505") redirect("/admin/invitations/accept?error=membership");
    const { error: inviteError } = await supabase.from("bar_invites").update({ accepted_at: new Date().toISOString() }).eq("id", invite.id);
    if (inviteError) redirect("/admin/invitations/accept?error=invite");
  }
  revalidatePath("/admin");
  revalidatePath("/admin/team");
  redirect("/admin");
}
