import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Carta — una mejor mesa empieza acá",
  description: "Cartas digitales para descubrir cada detalle de la mesa.",
  openGraph: { title: "Carta — una mejor mesa empieza acá", description: "Cartas digitales para descubrir cada detalle de la mesa.", type: "website", locale: "es_AR" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#f4f1ea" };

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="es-AR"><body>{children}</body></html>;
}
