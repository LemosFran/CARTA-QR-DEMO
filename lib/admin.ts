import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function getAdminContext() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: members } = await supabase.from("bar_members").select("bar_id,role,created_at").eq("user_id", user.id).order("created_at");
  if (!members?.length) redirect("/admin/setup");
  const cookieStore = await cookies();
  const activeId = cookieStore.get("active_bar_id")?.value;
  const member = members.find((item) => item.bar_id === activeId) ?? members[0];
  const { data: bar } = await supabase.from("bars").select("id,name,slug,currency,is_active,description,primary_color,address,phone,instagram_url,logo_path,cover_path").eq("id", member.bar_id).single();
  if (!bar) redirect("/admin/setup");
  const { data: allBars } = await supabase.from("bars").select("id,name,slug").in("id", members.map((item) => item.bar_id));
  const roles = new Map(members.map((item) => [item.bar_id, item.role as "owner" | "staff"]));
  const availableBars = (allBars ?? []).map((item) => ({ ...item, role: roles.get(item.id) ?? "staff" as const }));
  return { supabase, user, bar, role: member.role as "owner" | "staff", availableBars };
}
