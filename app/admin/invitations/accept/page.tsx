import { redirect } from "next/navigation";
import { acceptInvitesAction } from "@/app/admin/actions";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

export default async function AcceptInvitesPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) redirect("/admin/login");
  const { data: invites } = await supabase.from("bar_invites").select("id").eq("email", user.email.toLowerCase()).is("accepted_at", null).gt("expires_at", new Date().toISOString());
  if (!invites?.length) redirect("/admin");
  const params = await searchParams;
  return <main className="admin-body"><section className="auth-wrap"><Link className="wordmark" href="/">carta.</Link><h1>Ya casi estás.</h1><p className="admin-muted">Te invitaron a colaborar en una carta. Al aceptar, vas a poder actualizar productos y su disponibilidad.</p>{params.error && <p className="auth-error" role="alert">No pudimos completar la invitación. Volvé a abrir el enlace del correo.</p>}<form action={acceptInvitesAction} className="auth-card"><button className="admin-submit" type="submit">Aceptar invitación ↗</button></form></section></main>;
}
