import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { PRIMARY_BAR_SLUG } from "@/lib/single-bar";

export async function getAdminContext() {
  const supabase = createAdminClient();
  const { data: bar } = await supabase.from("bars").select("id,name,slug,currency,is_active,description,primary_color,address,phone,instagram_url,logo_path,cover_path").eq("slug", PRIMARY_BAR_SLUG).maybeSingle();
  if (!bar) redirect("/admin_auth/setup");
  return { supabase, bar, role: "owner" as const };
}
