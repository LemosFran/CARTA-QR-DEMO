import type { Metadata } from "next";
import Link from "next/link";
import { requestPasswordResetAction } from "@/app/admin/actions";

export const metadata: Metadata = { title: "Recuperar acceso · Carta", robots: { index: false, follow: false } };

export default async function PasswordRecoveryPage({ searchParams }: { searchParams: Promise<{ error?: string; sent?: string }> }) {
  const params = await searchParams;
  const error = params.error === "rate-limit"
    ? "Supabase limitó temporalmente el envío de correos. Esperá un rato y volvé a pedir el enlace."
    : params.error
      ? "No pudimos enviar el enlace. Revisá el correo e intentá de nuevo."
      : null;
  return <main className="admin-body"><section className="auth-wrap"><Link className="wordmark" href="/">carta.</Link><h1>Recuperar acceso.</h1><p className="admin-muted">Te mandamos un enlace para elegir una contraseña nueva.</p>{error && <p className="auth-error" role="alert">{error}</p>}{params.sent && <p className="admin-muted" role="status">Si ese correo tiene una cuenta, vas a recibir el enlace. Revisá también Spam.</p>}<form action={requestPasswordResetAction} className="auth-card"><div className="field"><label htmlFor="recovery-email">Correo de tu cuenta</label><input id="recovery-email" name="email" type="email" autoComplete="email" required /></div><button type="submit" className="admin-submit">Enviar enlace de recuperación</button></form><Link className="auth-link" href="/admin/login">Volver al acceso del equipo</Link></section></main>;
}
