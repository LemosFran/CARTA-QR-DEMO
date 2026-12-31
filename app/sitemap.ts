import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";
import { getSiteUrl } from "@/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = getSiteUrl();
  const routes: MetadataRoute.Sitemap = [{ url: origin, changeFrequency: "monthly", priority: 0.6 }];
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("bars").select("slug,updated_at").eq("is_active", true);
    for (const bar of data ?? []) routes.push({ url: `${origin}/bar/${bar.slug}`, lastModified: bar.updated_at, changeFrequency: "weekly", priority: 0.9 });
  } catch {
    // A fresh project can have no public bars yet.
  }
  return routes;
}
