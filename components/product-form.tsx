"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import { createUploadUrlAction, saveProductAction } from "@/app/admin/actions";
import { createClient } from "@/lib/supabase/client";
import { optimizedWebp } from "@/lib/optimize-image";

type FormCategory = { id: string; name: string; type: "food" | "drink" };
type FormProduct = { id: string; name: string; description: string | null; price: number; category_id: string; image_path: string | null; image_url: string | null; is_available: boolean; is_featured: boolean; badge: string | null; display_order: number };

export function ProductForm({ categories, product }: { categories: FormCategory[]; product?: FormProduct }) {
  const [preview, setPreview] = useState(product?.image_url ?? "");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage("");
    const form = event.currentTarget;
    try {
      const file = (form.elements.namedItem("image") as HTMLInputElement).files?.[0];
      if (file) {
        const blob = await optimizedWebp(file);
        const { path, token } = await createUploadUrlAction("product");
        const { error } = await createClient().storage.from("bar-media").uploadToSignedUrl(path, token, blob, { contentType: "image/webp", cacheControl: "3600" });
        if (error) throw new Error("No pudimos subir la imagen. Revisá el archivo e intentá de nuevo.");
        (form.elements.namedItem("image_path") as HTMLInputElement).value = path;
      }
      await saveProductAction(new FormData(form));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No pudimos guardar el producto.");
      setBusy(false);
    }
  }
  return <form action={saveProductAction} onSubmit={submit} className="form-grid">
    {product && <input type="hidden" name="id" value={product.id} />}
    <input type="hidden" name="image_path" defaultValue={product?.image_path ?? ""} />
    <div className="field"><label>Nombre</label><input name="name" defaultValue={product?.name ?? ""} required maxLength={100} /></div>
    <div className="field"><label>Categoría</label><select name="category_id" defaultValue={product?.category_id ?? categories[0]?.id} required>{categories.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.type === "food" ? "Comidas" : "Bebidas"}</option>)}</select></div>
    <div className="field"><label>Precio (ARS)</label><input name="price" type="number" min="0" step="0.01" defaultValue={product?.price ?? ""} required /></div>
    <div className="field"><label>Orden</label><input name="display_order" type="number" step="1" defaultValue={product?.display_order ?? 0} /></div>
    <div className="field full"><label>Descripción</label><textarea name="description" maxLength={320} defaultValue={product?.description ?? ""} /></div>
    <div className="field"><label>Etiqueta</label><select name="badge" defaultValue={product?.badge ?? ""}><option value="">Sin etiqueta</option><option value="Favorito">Favorito</option><option value="Nuevo">Nuevo</option><option value="Temporada">Temporada</option></select></div>
    <div className="field"><label>Fotografía · JPG, PNG, WebP o AVIF · máx. 10 MB</label><input name="image" type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(event) => { const file = event.currentTarget.files?.[0]; if (file) setPreview(URL.createObjectURL(file)); }} />{preview && <Image className="upload-preview" src={preview} alt="Previsualización del producto" width={640} height={400} unoptimized />}</div>
    <div className="field full" style={{ display: "flex", flexDirection: "row", gap: 22 }}><label><input type="checkbox" name="is_available" defaultChecked={product?.is_available ?? true} /> Disponible</label><label><input type="checkbox" name="is_featured" defaultChecked={product?.is_featured ?? false} /> Destacado</label></div>
    <div className="field full">{message && <p className="auth-error" role="alert">{message}</p>}<button className="admin-submit" type="submit" disabled={busy}>{busy ? "Subiendo y guardando…" : product ? "Guardar cambios" : "Crear producto"}</button></div>
  </form>;
}
