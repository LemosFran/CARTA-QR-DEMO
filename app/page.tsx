import Link from "next/link";

export default function HomePage() {
  return <main className="landing"><nav className="landing-nav"><Link className="wordmark" href="/">carta.</Link><Link href="/admin/login">Entrar al panel ↗</Link></nav><section className="landing-content"><p className="eyebrow">CARTAS DIGITALES PARA MESA LARGA</p><h1>Lo rico también se lee.</h1><p>Una carta clara, cuidada y siempre al día. Una experiencia hecha para abrir desde el teléfono y quedarse un rato.</p><div className="landing-actions"><Link className="button-primary" href="/preview">Ver carta de muestra ↗</Link><Link className="button-secondary" href="/admin/login">Administrar mi carta</Link></div></section></main>;
}
