import Link from "next/link";
import type { ReactNode } from "react";
import { selectBarAction, signOutAction } from "@/app/admin/actions";

type AdminBarOption = { id: string; name: string; slug: string; role: "owner" | "staff" };
export function AdminFrame({ children, barId, barName, slug, role, availableBars }: { children: ReactNode; barId: string; barName: string; slug: string; role: "owner" | "staff"; availableBars: AdminBarOption[] }) {
  return <main className="admin-body"><div className="admin-shell"><header className="admin-top"><div><Link href="/admin" className="admin-brand">carta.<span>{barName}</span></Link>{availableBars.length > 1 && <form className="bar-switcher" action={selectBarAction}><select name="bar_id" aria-label="Establecimiento activo" defaultValue={barId}>{availableBars.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select><button type="submit">Cambiar</button></form>}</div><nav className="admin-nav"><Link href="/admin">Inicio</Link><Link href="/admin/setup?new=1">Nueva carta +</Link><Link href="/admin/products">Productos</Link>{role === "owner" && <><Link href="/admin/categories">Categorías</Link><Link href="/admin/team">Equipo</Link><Link href="/admin/settings">Ajustes</Link></>}<Link href={`/bar/${slug}`} target="_blank">Ver carta ↗</Link><form action={signOutAction}><button type="submit">Salir</button></form></nav></header>{children}</div></main>;
}
