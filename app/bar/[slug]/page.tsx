import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MenuExperience } from "@/components/menu";
import { getPublicMenu } from "@/lib/menu";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const menu = await getPublicMenu(slug);
  if (!menu) return { title: "Carta no disponible" };
  const title = `${menu.bar.name} · Carta`;
  const description = menu.bar.description ?? `Explorá la carta de ${menu.bar.name}.`;
  return { title, description, openGraph: { title, description, type: "website", images: menu.bar.cover_url ? [{ url: menu.bar.cover_url }] : [] }, robots: { index: true, follow: true } };
}

export default async function BarMenuPage({ params }: Props) {
  const { slug } = await params;
  const menu = await getPublicMenu(slug);
  if (!menu) notFound();
  return <MenuExperience menu={menu} />;
}
