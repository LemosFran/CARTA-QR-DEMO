import Link from "next/link";
import { AdminFrame } from "@/components/admin-frame";
import { getAdminContext } from "@/lib/admin";

export default async function AdminHomePage() {
  const { supabase, bar, role, availableBars } = await getAdminContext();
  const [products, categories, available, unavailable] = await Promise.all([
    supabase.from("products").select("id", { count: "exact", head: true }).eq("bar_id", bar.id),
    supabase.from("categories").select("id", { count: "exact", head: true }).eq("bar_id", bar.id),
    supabase.from("products").select("id", { count: "exact", head: true }).eq("bar_id", bar.id).eq("is_available", true),
    supabase.from("products").select("id", { count: "exact", head: true }).eq("bar_id", bar.id).eq("is_available", false),
  ]);
  return <AdminFrame barId={bar.id} availableBars={availableBars} barName={bar.name} slug={bar.slug} role={role}><section className="admin-head"><div><p className="eyebrow">PANEL DEL ESTABLECIMIENTO</p><h1>Buen día.</h1><p className="admin-muted">La carta de {bar.name}, siempre a mano.</p></div><span className="admin-tag">{role === "owner" ? "OWNER" : "STAFF"}</span></section><section className="stats-grid" aria-label="Resumen de la carta"><div className="stat-box"><span>PRODUCTOS</span><strong>{products.count ?? 0}</strong></div><div className="stat-box"><span>CATEGORÍAS</span><strong>{categories.count ?? 0}</strong></div><div className="stat-box"><span>DISPONIBLES</span><strong>{available.count ?? 0}</strong></div><div className="stat-box"><span>DESACTIVADOS</span><strong>{unavailable.count ?? 0}</strong></div></section><section className="admin-panel"><h2>Seguí por acá</h2><div className="quick-links"><Link href="/admin/products">Editar productos ↗</Link>{role === "owner" && <Link href="/admin/categories">Ordenar categorías ↗</Link>}{role === "owner" && <Link href="/admin/settings">Ajustar tu carta ↗</Link>}<Link href={`/bar/${bar.slug}`} target="_blank">Abrir carta pública ↗</Link></div></section><section className="admin-panel"><h2>Tu enlace público</h2><p className="admin-muted">Compartilo o convertí la dirección en un código QR.</p><Link className="button-secondary" href={`/bar/${bar.slug}`} target="_blank">/bar/{bar.slug} ↗</Link></section></AdminFrame>;
}
