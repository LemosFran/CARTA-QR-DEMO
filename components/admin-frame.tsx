import Link from "next/link";
import type { ReactNode } from "react";

export function AdminFrame({ children, barName }: { children: ReactNode; barName: string; role?: "owner" | "staff" }) {
  return <main className="admin-body"><div className="admin-shell"><header className="admin-top"><Link href="/admin_auth" className="admin-brand">carta.<span>{barName}</span></Link><nav className="admin-nav"><Link href="/admin_auth">Inicio</Link><Link href="/admin_auth/products">Productos</Link><Link href="/admin_auth/categories">Categorías</Link><Link href="/admin_auth/settings">Ajustes</Link><Link href="/" target="_blank">Ver carta ↗</Link></nav></header>{children}</div></main>;
}
