import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PRIMARY_BAR_SLUG } from "@/lib/single-bar";

export async function getAdminContext() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: bar } = await supabase.from("bars").select("id,name,slug,currency,is_active,description,primary_color,address,phone,instagram_url,logo_path,cover_path").eq("slug", PRIMARY_BAR_SLUG).maybeSingle();
  if (!bar) redirect("/admin/setup");
  const { data: member } = await supabase.from("bar_members").select("role").eq("bar_id", bar.id).eq("user_id", user.id).maybeSingle();
  if (!member) redirect("/admin/setup?error=member");
  return { supabase, user, bar, role: member.role as "owner" | "staff" };
}
