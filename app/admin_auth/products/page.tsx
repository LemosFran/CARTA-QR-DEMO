import { AdminFrame } from "@/components/admin-frame";
import Image from "next/image";
import { ProductForm } from "@/components/product-form";
import { deleteProductAction } from "@/app/admin/actions";
import { ConfirmActionForm } from "@/components/confirm-action-form";
import { getAdminContext } from "@/lib/admin";
import { formatPrice } from "@/lib/format-price";

type Props = { searchParams: Promise<{ error?: string; saved?: string }> };
export default async function ProductsPage({ searchParams }: Props) {
  const { supabase, bar } = await getAdminContext();
  const [categoryResult, productResult] = await Promise.all([
    supabase.from("categories").select("id,name,type").eq("bar_id", bar.id).order("display_order"),
    supabase.from("products").select("id,name,description,price,category_id,image_path,is_available,is_featured,badge,display_order").eq("bar_id", bar.id).order("display_order"),
  ]);
  const categories = categoryResult.data ?? [];
  const products = await Promise.all((productResult.data ?? []).map(async (product) => {
    if (product.image_path?.startsWith("https://images.unsplash.com/")) {
      return { ...product, price: Number(product.price), image_url: product.image_path };
    }
    const { data } = product.image_path ? await supabase.storage.from("bar-media").createSignedUrl(product.image_path, 60 * 30) : { data: null };
    return { ...product, price: Number(product.price), image_url: data?.signedUrl ?? null };
  }));
  const params = await searchParams;
  const message = params.error === "invalid" ? "Revisá nombre, categoría, orden y precio." : params.error === "image" ? "La imagen debe pertenecer a este establecimiento." : params.error ? "No pudimos guardar el producto. Revisá la categoría y volvé a intentar." : params.saved ? "Cambios guardados." : null;
  return <AdminFrame barName={bar.name}><section className="admin-head"><div><p className="eyebrow">CARTA · EDICIÓN</p><h1>Productos</h1><p className="admin-muted">Precios, fotos y disponibilidad de cada plato.</p></div></section>{message && <p className={params.error ? "auth-error" : "admin-muted"} role="status">{message}</p>}{categories.length === 0 ? <section className="admin-panel"><h2>Primero armemos las secciones</h2><p className="admin-muted">Creá una categoría de comida o bebida antes de sumar productos.</p><a className="button-primary" href="/admin_auth/categories">Crear categorías ↗</a></section> : <><section className="admin-panel"><h2>Nuevo producto</h2><ProductForm categories={categories} /></section><section className="admin-panel"><h2>En la carta <span className="admin-muted">· {products.length}</span></h2>{products.length ? <div className="admin-list">{products.map((product) => <details key={product.id}><summary className="product-admin-summary"><span className="admin-product-heading">{product.image_url && <Image className="admin-product-thumb" src={product.image_url} alt="" width={48} height={48} unoptimized />}<span><strong>{product.name}</strong><small>{categories.find((category) => category.id === product.category_id)?.name ?? "Categoría"} · {formatPrice(product.price, bar.currency)}</small></span></span><span>{product.is_available ? "Disponible" : "Agotado"} · Editar</span></summary><div className="admin-panel"><ProductForm categories={categories} product={product} /><ConfirmActionForm action={deleteProductAction} id={product.id} message="¿Eliminar este producto? No se puede deshacer."><button className="danger-button" type="submit">Eliminar producto</button></ConfirmActionForm></div></details>)}</div> : <p className="admin-muted">Todavía no hay productos. El primero ya puede salir.</p>}</section></>}</AdminFrame>;
}
