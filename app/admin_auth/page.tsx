import Link from "next/link";
import { AdminFrame } from "@/components/admin-frame";
import { getAdminContext } from "@/lib/admin";

export default async function AdminHomePage() {
  const { supabase, bar, role } = await getAdminContext();
  const [products, categories, available, unavailable] = await Promise.all([
    supabase.from("products").select("id", { count: "exact", head: true }).eq("bar_id", bar.id),
    supabase.from("categories").select("id", { count: "exact", head: true }).eq("bar_id", bar.id),
    supabase.from("products").select("id", { count: "exact", head: true }).eq("bar_id", bar.id).eq("is_available", true),
    supabase.from("products").select("id", { count: "exact", head: true }).eq("bar_id", bar.id).eq("is_available", false),
  ]);
  return <AdminFrame barName={bar.name} role={role}><section className="admin-head"><div><p className="eyebrow">PANEL DEL ESTABLECIMIENTO</p><h1>Buen día.</h1><p className="admin-muted">La carta de {bar.name}, siempre a mano.</p></div><span className="admin-tag">{role === "owner" ? "OWNER" : "STAFF"}</span></section><section className="stats-grid" aria-label="Resumen de la carta"><div className="stat-box"><span>PRODUCTOS</span><strong>{products.count ?? 0}</strong></div><div className="stat-box"><span>CATEGORÍAS</span><strong>{categories.count ?? 0}</strong></div><div className="stat-box"><span>DISPONIBLES</span><strong>{available.count ?? 0}</strong></div><div className="stat-box"><span>DESACTIVADOS</span><strong>{unavailable.count ?? 0}</strong></div></section><section className="admin-panel"><h2>Seguí por acá</h2><div className="quick-links"><Link href="/admin_auth/products">Editar productos ↗</Link>{role === "owner" && <Link href="/admin_auth/categories">Ordenar categorías ↗</Link>}{role === "owner" && <Link href="/admin_auth/settings">Ajustar tu carta ↗</Link>}<Link href="/" target="_blank">Abrir carta pública ↗</Link></div></section><section className="admin-panel"><h2>Dirección de la carta</h2><p className="admin-muted">Compartí la página principal de este sitio o usala en el código QR del local.</p><Link className="button-secondary" href="/" target="_blank">Abrir la carta ↗</Link></section></AdminFrame>;
}
