import { redirect } from "next/navigation";
import { AdminFrame } from "@/components/admin-frame";
import { BrandImageUploader } from "@/components/brand-image-uploader";
import { saveSettingsAction } from "@/app/admin/actions";
import { getAdminContext } from "@/lib/admin";

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string }> }) {
  const { bar, role, supabase, availableBars } = await getAdminContext();
  if (role !== "owner") redirect("/admin");
  const [logo, cover] = await Promise.all([
    bar.logo_path ? supabase.storage.from("bar-media").createSignedUrl(bar.logo_path, 60 * 30) : Promise.resolve({ data: null }),
    bar.cover_path ? supabase.storage.from("bar-media").createSignedUrl(bar.cover_path, 60 * 30) : Promise.resolve({ data: null }),
  ]);
  const { data: menuSettings } = await supabase.from("menu_settings").select("settings").eq("bar_id", bar.id).maybeSingle();
  const rawSettings = menuSettings?.settings;
  const fontStyle = rawSettings && typeof rawSettings === "object" && !Array.isArray(rawSettings) && rawSettings.font_style === "quiet" ? "quiet" : "editorial";
  const params = await searchParams;
  return <AdminFrame barId={bar.id} availableBars={availableBars} barName={bar.name} slug={bar.slug} role={role}><section className="admin-head"><div><p className="eyebrow">IDENTIDAD · CONFIGURACIÓN</p><h1>Tu casa, tu manera.</h1><p className="admin-muted">Información pública y detalles básicos de la carta.</p></div></section>{params.error && <p className="auth-error" role="alert">No pudimos guardar. Revisá los datos e intentá de nuevo.</p>}{params.saved && <p className="admin-muted" role="status">Cambios guardados.</p>}<section className="admin-panel"><form action={saveSettingsAction} className="form-grid"><div className="field"><label>Nombre</label><input name="name" defaultValue={bar.name} required minLength={2} maxLength={100} /></div><div className="field"><label>Moneda · código ISO</label><select name="currency" defaultValue={bar.currency}><option value="ARS">ARS · Peso argentino</option><option value="USD">USD · Dólar estadounidense</option><option value="UYU">UYU · Peso uruguayo</option><option value="CLP">CLP · Peso chileno</option><option value="BRL">BRL · Real brasileño</option></select></div><div className="field full"><label>Descripción</label><textarea name="description" maxLength={500} defaultValue={bar.description ?? ""} /></div><div className="field"><label>Color de acento</label><input name="primary_color" type="color" defaultValue={bar.primary_color} /></div><div className="field"><label>Tipografía de la carta</label><select name="font_style" defaultValue={fontStyle}><option value="editorial">Editorial · serif con personalidad</option><option value="quiet">Contemporánea · sans serif</option></select></div><div className="field"><label>Dirección</label><input name="address" maxLength={180} defaultValue={bar.address ?? ""} /></div><div className="field"><label>Teléfono de contacto</label><input name="phone" type="tel" maxLength={40} defaultValue={bar.phone ?? ""} /></div><div className="field"><label>Instagram · URL completa</label><input name="instagram_url" type="url" placeholder="https://instagram.com/tu-casa" defaultValue={bar.instagram_url ?? ""} /></div><div className="field full"><button className="admin-submit" type="submit">Guardar cambios</button></div></form></section><section className="admin-panel"><h2>Fotos de tu casa</h2><div className="brand-uploads"><BrandImageUploader barId={bar.id} kind="logo" currentUrl={logo.data?.signedUrl ?? null} /><BrandImageUploader barId={bar.id} kind="cover" currentUrl={cover.data?.signedUrl ?? null} /></div></section></AdminFrame>;
}
