import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { updatePasswordAction } from "@/app/admin/actions";

export const metadata: Metadata = { title: "Nueva contraseña · Carta", robots: { index: false, follow: false } };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login?error=recovery");
  const params = await searchParams;
  const error = params.error === "invalid"
    ? "Las contraseñas deben coincidir y tener al menos 10 caracteres."
    : params.error
      ? "No pudimos guardar la contraseña. Volvé a pedir un enlace de recuperación."
      : null;
  return <main className="admin-body"><section className="auth-wrap"><Link className="wordmark" href="/">carta.</Link><h1>Elegí una contraseña.</h1><p className="admin-muted">Usá al menos 10 caracteres.</p>{error && <p className="auth-error" role="alert">{error}</p>}<form action={updatePasswordAction} className="auth-card"><div className="field"><label htmlFor="new-password">Nueva contraseña</label><input id="new-password" name="password" type="password" autoComplete="new-password" minLength={10} required /></div><div className="field"><label htmlFor="password-confirmation">Repetí la contraseña</label><input id="password-confirmation" name="password_confirmation" type="password" autoComplete="new-password" minLength={10} required /></div><button type="submit" className="admin-submit">Guardar contraseña</button></form></section></main>;
}
