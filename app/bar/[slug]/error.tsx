"use client";

export default function MenuError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="landing"><section className="landing-content"><p className="eyebrow">UN MOMENTO</p><h1>La carta no cargó.</h1><p>La conexión se interrumpió. Probá de nuevo dentro de un instante.</p><button className="button-primary" type="button" onClick={reset}>Reintentar ↻</button></section></main>;
}
