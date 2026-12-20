import { routing } from "@/i18n/routing";
import { blogPosts } from "@/data/blog";
import { isListedEditorial, publicEditorialSlug } from "@/data/blog-urls";
import { CLUB_PAGE_LIVE } from "@/data/club";
import { getMainDisciplines } from "@/data/disciplines";
import { disciplinePath, isIndexableProduct, productPath, publicUrl } from "@/lib/seo-urls";
import { products } from "@/data/products";

export type SitemapChangeFrequency =
  | "always"
  | "hourly"
  | "daily"
  | "weekly"
  | "monthly"
  | "yearly"
  | "never";

export type SitemapRoute = {
  path: string;
  changeFrequency: SitemapChangeFrequency;
  priority: number;
  lastModified?: Date;
  /** If set, each locale uses this function to pick the public path. */
  pathForLocale?: (locale: string) => string;
};

const STATIC_ROUTES: SitemapRoute[] = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/clases", changeFrequency: "weekly", priority: 0.9 },
  { path: "/tarifas", changeFrequency: "weekly", priority: 0.9 },
  { path: "/reserva", changeFrequency: "weekly", priority: 0.9 },
  ...(CLUB_PAGE_LIVE
    ? [{ path: "/club", changeFrequency: "monthly" as const, priority: 0.8 }]
    : []),
  { path: "/como-llegar", changeFrequency: "monthly", priority: 0.8 },
  { path: "/blog", changeFrequency: "weekly", priority: 0.7 },
  { path: "/blog/guias", changeFrequency: "weekly", priority: 0.65 },
  { path: "/preguntas-frecuentes", changeFrequency: "monthly", priority: 0.7 },
  { path: "/contacto", changeFrequency: "monthly", priority: 0.7 },
  { path: "/aviso-legal", changeFrequency: "yearly", priority: 0.3 },
  { path: "/politica-de-privacidad", changeFrequency: "yearly", priority: 0.3 },
  { path: "/politica-de-cookies", changeFrequency: "yearly", priority: 0.3 },
  { path: "/politica-de-cancelacion", changeFrequency: "yearly", priority: 0.3 },
];

function disciplineRoutes(): SitemapRoute[] {
  return getMainDisciplines().map((d) => ({
    path: disciplinePath(d.id),
    changeFrequency: "monthly" as const,
    priority: 0.85,
  }));
}

function productRoutes(): SitemapRoute[] {
  return products.filter((product) => isIndexableProduct(product.id)).map((product) => ({
    path: productPath(product.id)!,
    changeFrequency: "weekly" as const,
    priority: 0.9,
  }));
}

function blogPostRoutes(): SitemapRoute[] {
  return blogPosts
    .filter((post) => isListedEditorial(post.slug))
    .map((post) => ({
      path: `/blog/${publicEditorialSlug(post.slug, "es")}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
      lastModified: new Date(post.date),
      pathForLocale: (locale: string) => `/blog/${publicEditorialSlug(post.slug, locale)}`,
    }));
}

export async function getSitemapRoutes(): Promise<SitemapRoute[]> {
  return [...STATIC_ROUTES, ...productRoutes(), ...disciplineRoutes(), ...blogPostRoutes()];
}

export function buildLocalizedUrl(locale: string, path: string): string {
  return publicUrl(locale, path);
}

export function buildLanguageAlternates(
  route: SitemapRoute,
): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const locale of routing.locales) {
    const path = route.pathForLocale?.(locale) ?? route.path;
    languages[locale] = publicUrl(locale, path);
  }
  const defaultPath = route.pathForLocale?.("es") ?? route.path;
  languages["x-default"] = publicUrl("es", defaultPath);
  return languages;
}

/** Fallback routes if dynamic sitemap building fails. */
export function getStaticSitemapFallbackRoutes(): SitemapRoute[] {
  return STATIC_ROUTES;
}
