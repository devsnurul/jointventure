import type { MetadataRoute } from "next";
import { GUIDES } from "@/lib/guides";
import { HAS_PRIVACY } from "@/lib/privacy";
import { IS_STAGING, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return IS_STAGING ? [] : ["/", "/install", ...GUIDES.map((g) => g.path), "/register", "/login", "/support", ...(HAS_PRIVACY ? ["/privacy"] : [])].map((path) => ({ url: SITE_URL + path }));
}
