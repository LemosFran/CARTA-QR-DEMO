"use client";

import { useState } from "react";
import { createBarAction } from "@/app/admin/actions";

function toSlug(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function BarSetupForm() {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [editedSlug, setEditedSlug] = useState(false);
  return <form action={createBarAction} className="auth-card"><div className="field"><label htmlFor="bar-name">Nombre del establecimiento</label><input id="bar-name" name="name" required minLength={2} maxLength={100} value={name} onChange={(event) => { setName(event.target.value); if (!editedSlug) setSlug(toSlug(event.target.value)); }} /></div><div className="field"><label htmlFor="bar-slug">Dirección de la carta</label><input id="bar-slug" name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" value={slug} onChange={(event) => { setSlug(toSlug(event.target.value)); setEditedSlug(true); }} /><small className="admin-muted">/bar/{slug || "tu-establecimiento"}</small></div><button className="admin-submit" type="submit">Crear mi carta ↗</button></form>;
}
