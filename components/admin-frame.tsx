import Link from "next/link";
import type { ReactNode } from "react";
import { signOutAction } from "@/app/admin/actions";

export function AdminFrame({ children, barName, role }: { children: ReactNode; barName: string; role: "owner" | "staff" }) {
  return <main className="admin-body"><div className="admin-shell"><header className="admin-top"><Link href="/admin" className="admin-brand">carta.<span>{barName}</span></Link><nav className="admin-nav"><Link href="/admin">Inicio</Link><Link href="/admin/products">Productos</Link>{role === "owner" && <><Link href="/admin/categories">Categorías</Link><Link href="/admin/team">Equipo</Link><Link href="/admin/settings">Ajustes</Link></>}<Link href="/" target="_blank">Ver carta ↗</Link><form action={signOutAction}><button type="submit">Salir</button></form></nav></header>{children}</div></main>;
}
