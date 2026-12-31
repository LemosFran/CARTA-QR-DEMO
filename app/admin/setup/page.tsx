import { redirect } from "next/navigation";
import { BarSetupForm } from "@/components/bar-setup-form";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { PRIMARY_BAR_SLUG } from "@/lib/single-bar";

export default async function SetupPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: member } = await supabase.from("bar_members").select("bar_id").eq("user_id", user.id).limit(1).maybeSingle();
  if (member) redirect("/admin");
  const { data: existingBar } = await supabase.from("bars").select("id").eq("slug", PRIMARY_BAR_SLUG).maybeSingle();
  const setupError = params.error === "invalid" ? "El nombre debe tener entre 2 y 100 caracteres." : params.error === "exists" ? "La carta ya está configurada. Iniciá sesión con una cuenta invitada por el propietario." : params.error ? "No se pudo guardar la carta en Supabase. Revisá la conexión y volvé a intentar." : null;
  return <main className="admin-body"><section className="auth-wrap"><Link className="wordmark" href="/">carta.</Link><h1>Dejemos lista tu carta.</h1><p className="admin-muted">Decinos cómo se llama el local. La dirección pública ya está definida y no va a cambiar.</p>{existingBar ? <p className="auth-error" role="alert">Esta carta ya está configurada. Pedile al propietario que te invite desde el panel.</p> : <>{setupError && <p className="auth-error" role="alert">{setupError}</p>}<BarSetupForm /></>}</section></main>;
}
