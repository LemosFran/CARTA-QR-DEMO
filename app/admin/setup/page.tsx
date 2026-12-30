import { redirect } from "next/navigation";
import { BarSetupForm } from "@/components/bar-setup-form";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

export default async function SetupPage({ searchParams }: { searchParams: Promise<{ error?: string; new?: string }> }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: member } = await supabase.from("bar_members").select("bar_id").eq("user_id", user.id).limit(1).maybeSingle();
  if (member && params.new !== "1") redirect("/admin");
  return <main className="admin-body"><section className="auth-wrap"><Link className="wordmark" href="/">carta.</Link><h1>Empecemos por tu casa.</h1><p className="admin-muted">Con esto creamos el espacio privado y la dirección de tu carta.</p>{params.error && <p className="auth-error" role="alert">Ese enlace ya está ocupado o los datos no son válidos. Probá con otro.</p>}<BarSetupForm /></section></main>;
}
