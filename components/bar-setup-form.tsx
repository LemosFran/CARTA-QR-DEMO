"use client";

import { useState } from "react";
import { createBarAction } from "@/app/admin/actions";

export function BarSetupForm() {
  const [name, setName] = useState("");
  return <form action={createBarAction} className="auth-card"><div className="field"><label htmlFor="bar-name">Nombre del establecimiento</label><input id="bar-name" name="name" required minLength={2} maxLength={100} value={name} onChange={(event) => setName(event.target.value)} /></div><p className="admin-muted">La carta queda publicada en la dirección principal. El nombre se puede cambiar después desde Ajustes.</p><button className="admin-submit" type="submit">Preparar mi carta ↗</button></form>;
}
