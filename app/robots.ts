import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  const origin = getSiteUrl();
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/admin_auth", "/preview"] }, sitemap: `${origin}/sitemap.xml` };
}
