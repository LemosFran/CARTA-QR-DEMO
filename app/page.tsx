import type { Metadata } from "next";
import Link from "next/link";
import { MenuExperience } from "@/components/menu";
import { getPublicMenu } from "@/lib/menu";
import { PRIMARY_BAR_SLUG } from "@/lib/single-bar";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const menu = await getPublicMenu(PRIMARY_BAR_SLUG);
  if (!menu) return { title: "Carta · En preparación", robots: { index: false, follow: false } };
  const title = `${menu.bar.name} · Carta`;
  const description = menu.bar.description ?? `Explorá la carta de ${menu.bar.name}.`;
  return {
    title,
    description,
    alternates: { canonical: "/" },
    openGraph: { title, description, type: "website", images: menu.bar.cover_url ? [{ url: menu.bar.cover_url }] : [] },
    robots: { index: true, follow: true },
  };
}

export default async function HomePage() {
  const menu = await getPublicMenu(PRIMARY_BAR_SLUG);
  if (menu) return <MenuExperience menu={menu} />;
  return <main className="admin-body"><section className="auth-wrap"><Link className="wordmark" href="/">carta.</Link><h1>La carta se está preparando.</h1><p className="admin-muted">Cuando esté lista, va a aparecer acá y este enlace va a seguir siendo el mismo.</p><Link className="button-secondary" href="/admin/login">Entrar al panel ↗</Link></section></main>;
}
