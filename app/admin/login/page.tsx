import type { Metadata } from "next";
import Link from "next/link";
import { signInAction, signUpAction } from "@/app/admin/actions";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { PRIMARY_BAR_SLUG } from "@/lib/single-bar";

export const metadata: Metadata = { title: "Acceso · Carta", robots: { index: false, follow: false } };
type Props = { searchParams: Promise<{ error?: string; [key: string]: string | undefined }> };

export default async function LoginPage({ searchParams }: Props) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) redirect("/admin");
  const { data: existingBar, error: barLookupError } = await supabase.from("bars").select("id").eq("slug", PRIMARY_BAR_SLUG).maybeSingle();
  const canRegisterOwner = !existingBar && !barLookupError;
  const params = await searchParams;
  const error = params.error === "credentials" ? "El correo o la contraseña no coinciden." : params.error === "recovery" ? "El enlace de recuperación venció o ya se usó. Pedí uno nuevo." : params.error === "signup-rate-limit" ? "Supabase frenó temporalmente los correos de confirmación por varios intentos. Revisá tu bandeja y Spam; cuando confirmes la cuenta, entrá con el formulario de arriba. Si no llegó el correo, esperá antes de volver a solicitarlo con el mismo correo." : params.error === "signup" ? "No pudimos crear la cuenta. Revisá los datos e intentá otra vez." : null;
  return <main className="admin-body"><section className="auth-wrap"><Link className="wordmark" href="/">carta.</Link><h1>Acceso del equipo.</h1><p className="admin-muted">Iniciá sesión para administrar productos, precios y disponibilidad.</p>{error && <p className="auth-error" role="alert">{error}</p>}{params["check-email"] && <p className="admin-muted" role="status">Te mandamos un correo para confirmar la cuenta. Después, volvé a iniciar sesión.</p>}<form action={signInAction} className="auth-card"><div className="field"><label htmlFor="login-email">Correo</label><input id="login-email" name="email" type="email" autoComplete="email" required /></div><div className="field"><label htmlFor="login-password">Contraseña</label><input id="login-password" name="password" type="password" autoComplete="current-password" required /></div><button type="submit" className="admin-submit">Entrar al panel ↗</button></form><Link className="auth-link" href="/admin/recovery">Olvidé mi contraseña</Link>{canRegisterOwner ? <><h2 style={{ font: "normal 22px var(--display)", margin: "34px 0 12px" }}>¿Primera vez por acá?</h2><form action={signUpAction} className="auth-card"><div className="field"><label htmlFor="signup-name">Tu nombre</label><input id="signup-name" name="full_name" autoComplete="name" required minLength={2} /></div><div className="field"><label htmlFor="signup-email">Correo</label><input id="signup-email" name="email" type="email" autoComplete="email" required /></div><div className="field"><label htmlFor="signup-password">Contraseña · mínimo 10 caracteres</label><input id="signup-password" name="password" type="password" autoComplete="new-password" minLength={10} required /></div><button type="submit" className="button-secondary">Crear cuenta de propietario</button></form></> : <p className="admin-muted" role="note">El panel es privado. El propietario del bar tiene que invitarte para darte acceso.</p>}</section></main>;
}
