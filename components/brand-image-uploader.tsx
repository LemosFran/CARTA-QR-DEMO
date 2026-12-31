"use client";

import { useState, type ChangeEvent } from "react";
import Image from "next/image";
import { createUploadUrlAction, saveBarAssetAction } from "@/app/admin/actions";
import { createClient } from "@/lib/supabase/client";
import { optimizedWebp } from "@/lib/optimize-image";

export function BrandImageUploader({ kind, currentUrl }: { kind: "logo" | "cover"; currentUrl: string | null }) {
  const [preview, setPreview] = useState(currentUrl ?? "");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    setBusy(true);
    setMessage("");
    try {
      const blob = await optimizedWebp(file);
      setPreview(URL.createObjectURL(blob));
      const { path, token } = await createUploadUrlAction(kind);
      const { error } = await createClient().storage.from("bar-media").uploadToSignedUrl(path, token, blob, { contentType: "image/webp", cacheControl: "3600" });
      if (error) throw new Error("No pudimos subir la imagen. Revisá el archivo e intentá de nuevo.");
      const formData = new FormData();
      formData.set("kind", kind);
      formData.set("path", path);
      await saveBarAssetAction(formData);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No pudimos guardar la imagen.");
    } finally { setBusy(false); }
  }
  return <div className="brand-uploader"><div className="field"><label htmlFor={`${kind}-file`}>{kind === "logo" ? "Logo" : "Portada"}</label><input id={`${kind}-file`} type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={upload} disabled={busy} /><small className="admin-muted">Se optimiza como WebP · 400 × 300 px mínimo · hasta 5 MB luego de optimizar.</small></div>{preview && <Image className={kind === "logo" ? "brand-logo-preview" : "upload-preview"} src={preview} alt={`Previsualización de ${kind === "logo" ? "logo" : "portada"}`} width={kind === "logo" ? 132 : 640} height={kind === "logo" ? 132 : 400} unoptimized />}{busy && <p className="admin-muted" role="status">Optimizando y guardando…</p>}{message && <p className="auth-error" role="alert">{message}</p>}</div>;
}
