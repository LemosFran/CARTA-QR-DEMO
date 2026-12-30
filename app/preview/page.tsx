import type { Metadata } from "next";
import { MenuExperience } from "@/components/menu";
import { demoMenu } from "@/lib/demo-menu";

export const metadata: Metadata = { title: "Casa Brava · Carta de muestra", robots: { index: false, follow: false } };
export default function PreviewPage() { return <MenuExperience menu={demoMenu} demo />; }
