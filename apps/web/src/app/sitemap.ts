import type { MetadataRoute } from "next";
import { ENTITY, SITE_URL } from "@/lib/legal";

export default function sitemap(): MetadataRoute.Sitemap {
  // As páginas legais só entram quando estiverem completas.
  return ["/", ...(ENTITY ? ["/privacidade", "/termos"] : [])].map((path) => ({ url: `${SITE_URL}${path}` }));
}
