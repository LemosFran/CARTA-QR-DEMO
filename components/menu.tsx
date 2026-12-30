"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { CSSProperties } from "react";
import type { MenuType, PublicMenu } from "@/lib/types";
import { formatPrice } from "@/lib/format-price";

export function MenuExperience({ menu, demo = false }: { menu: PublicMenu; demo?: boolean }) {
  const [type, setType] = useState<MenuType>("food");
  const [category, setCategory] = useState<string>("all");
  const [query, setQuery] = useState("");
  const visibleCategories = useMemo(() => menu.categories.filter((item) => item.type === type && (category === "all" || item.id === category)), [menu.categories, type, category]);
  const categoriesForType = menu.categories.filter((item) => item.type === type);
  const filteredCategories = visibleCategories.map((item) => ({ ...item, products: item.products.filter((product) => `${product.name} ${product.description ?? ""}`.toLocaleLowerCase("es-AR").includes(query.toLocaleLowerCase("es-AR"))) }));
  const hasAny = filteredCategories.some((item) => item.products.length > 0);

  return (
    <main className={`menu-shell ${menu.fontStyle === "quiet" ? "font-quiet" : ""}`} style={{ "--brand": menu.bar.primary_color } as CSSProperties}>
      {demo && <div className="demo-ribbon">Vista de muestra <span>·</span> el contenido se reemplazará con tu carta</div>}
      <header className="menu-hero">
        <div className="hero-photo" role="img" aria-label="Interior y propuesta gastronómica del establecimiento" style={menu.bar.cover_url ? { backgroundImage: `url("${menu.bar.cover_url}")` } : undefined} />
        <div className="hero-shade" />
        <div className="hero-topline">{menu.bar.logo_url ? <img className="hero-logo" src={menu.bar.logo_url} alt={`${menu.bar.name}, logo`} /> : <span className="hero-mark">C.</span>}<span className="hero-label">CARTA DE LA CASA</span></div>
        <div className="hero-copy">
          <p className="eyebrow">COCINA DE BARRIO · CÓRDOBA</p>
          <h1>{menu.bar.name}</h1>
          {menu.bar.description && <p className="hero-description">{menu.bar.description}</p>}
          <div className="hero-meta">{menu.bar.address && <span>{menu.bar.address}</span>}{menu.bar.address && menu.bar.instagram_url && <i />}{menu.bar.instagram_url && <a href={menu.bar.instagram_url} target="_blank" rel="noreferrer">Instagram ↗</a>}</div>
        </div>
        <div className="hero-index">01 <span>/</span> 04</div>
      </header>

      <section className="menu-content" aria-label="Carta del establecimiento">
        <div className="menu-intro"><div><p className="eyebrow ink">BUENO, ¿QUÉ SE TE ANTOJA?</p><h2>La carta<span>.</span></h2></div><p className="menu-note">Todo sale de nuestra cocina.<br />Preguntanos por opciones vegetarianas.</p></div>
        <div className="menu-controls">
          <div className="segmented" role="tablist" aria-label="Tipo de carta">
            <button type="button" role="tab" aria-selected={type === "food"} className={type === "food" ? "selected" : ""} onClick={() => { setType("food"); setCategory("all"); }}>Comidas <span>01</span></button>
            <button type="button" role="tab" aria-selected={type === "drink"} className={type === "drink" ? "selected" : ""} onClick={() => { setType("drink"); setCategory("all"); }}>Bebidas <span>02</span></button>
          </div>
          <label className="search-field"><span aria-hidden="true">⌕</span><input aria-label="Buscar en la carta" placeholder="Buscar algo rico" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
        </div>
        <nav className="category-nav" aria-label="Categorías">
          <button type="button" className={category === "all" ? "active" : ""} onClick={() => setCategory("all")}>Todo</button>
          {categoriesForType.map((item, index) => <button type="button" key={item.id} className={category === item.id ? "active" : ""} onClick={() => setCategory(item.id)}>{item.name}<sup>{String(index + 1).padStart(2, "0")}</sup></button>)}
        </nav>
        {filteredCategories.map((item) => {
          const products = item.products;
          if (products.length === 0) return null;
          return <section className="category-section" key={item.id}><div className="category-heading"><div><span className="category-no">{String(item.display_order + 1).padStart(2, "0")}</span><h3>{item.name}</h3></div><p>{item.description}</p></div><div className="product-list">{products.map((product) => <article className={`product-row ${!product.is_available ? "unavailable" : ""}`} key={product.id}>
            {product.image_url && <div className="product-image"><img src={product.image_url} alt="" loading="lazy" /></div>}
            <div className="product-copy"><div className="product-title-line"><h4>{product.name}</h4>{(product.badge || product.is_featured) && <span className="product-badge">{product.badge ?? "Destacado"}</span>}</div><p>{product.description}</p>{!product.is_available && <span className="sold-out">Por hoy, agotado</span>}</div>
            <span className="product-price">{formatPrice(product.price, menu.bar.currency)}</span>
          </article>)}</div></section>;
        })}
        {!hasAny && <div className="empty-menu"><span>—</span><h3>{query ? "No encontramos eso." : "Estamos preparando la carta."}</h3><p>{query ? "Probá con otro nombre o ingrediente." : "Volvé en un ratito para ver lo que salió de cocina."}</p></div>}
      </section>
      <footer className="menu-footer"><span>HECHO PARA DISFRUTAR DESPACIO</span><Link href="/">Carta <b>↗</b></Link><span>BUEN PROVECHO.</span></footer>
    </main>
  );
}
