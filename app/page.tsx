import type { Metadata } from "next";
import { MenuExperience } from "@/components/menu";
import { getPublicMenu } from "@/lib/menu";
import { placeholderMenu } from "@/lib/placeholder-menu";
import { PRIMARY_BAR_SLUG } from "@/lib/single-bar";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const menu = await getPublicMenu(PRIMARY_BAR_SLUG);
  if (!menu) return { title: "La Casa · Carta de muestra", description: "Una carta de ejemplo para ver la experiencia pública." };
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
  return <MenuExperience menu={menu ?? placeholderMenu} placeholder={!menu} />;
}
