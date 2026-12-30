/**
 * Amazon affiliate product posts removed from the public blog (Oct 2026).
 * Keep permanent redirects so Search Console 404s and leftover rankings
 * land on useful Explora guides instead of soft-404 pages.
 */

export type RemovedAffiliateDestination =
  | "blog"
  | "gafas"
  | "que-llevar"
  | "seguridad"
  | "forfait"
  | "primera-vez";

/** Slug (ES or EN public form) → best topical guide. */
export const REMOVED_AFFILIATE_BLOG_DESTINATIONS: Record<string, RemovedAffiliateDestination> = {
  // Goggles / eyewear
  "oho-sunshine-4k-camera-smart-ski-goggles": "gafas",
  "gafas-esqui-oho-sunshine-camara-4k": "gafas",
  "gafas-oakley-flight-deck-xm": "gafas",
  "oakley-flight-deck-xm-goggles": "gafas",
  "back-protector-poc-spine-vpd-air-vest": "seguridad",
  "poc-fornix-mips-casco-esqui": "seguridad",
  "mammut-barryvox-light-package-snow-safety-kit": "seguridad",
  "mammut-barryvox-light-package": "seguridad",

  // Pack / comfort / base layers
  "snowpea-ski-boot-dryer": "que-llevar",
  "secador-botas-esqui-snowpea": "que-llevar",
  "heated-insoles-thermrup": "que-llevar",
  "thermrup-heated-insoles": "que-llevar",
  "base-layer-merino-tech-merino-wool-men": "que-llevar",
  "merino-tech-review": "que-llevar",
  "ropa-termica-merino-tech-lana-merino-hombre": "que-llevar",
  "helly-hansen-swift-ht-manoplas": "que-llevar",
  "helly-hansen-swift-ht-mittens": "que-llevar",
  "protector-labial-spf-esqui": "que-llevar",
  "sorel-caribou-wool-botas-nieve": "que-llevar",
  "best-xcman-snowboard-bag-sierra-nevada": "que-llevar",
  "xcman-snowboard-bag": "que-llevar",
};

const GUIDE_SLUGS: Record<
  Exclude<RemovedAffiliateDestination, "blog">,
  { es: string; en: string }
> = {
  gafas: {
    es: "gafas-esqui-snowboard-sierra-nevada",
    en: "ski-goggles-sierra-nevada",
  },
  "que-llevar": {
    es: "que-llevar-esqui-sierra-nevada",
    en: "what-to-pack-skiing-sierra-nevada",
  },
  seguridad: {
    es: "seguridad-esqui-snowboard-sierra-nevada",
    en: "ski-snowboard-safety-sierra-nevada",
  },
  forfait: {
    es: "forfait-sierra-nevada-guia-compra",
    en: "sierra-nevada-lift-pass-guide",
  },
  "primera-vez": {
    es: "primera-vez-esqui-sierra-nevada",
    en: "first-time-skiing-sierra-nevada",
  },
};

export function removedAffiliateDestination(
  slug: string,
  locale: string,
): "/blog" | { pathname: "/blog/[slug]"; params: { slug: string } } {
  const key = slug.trim().toLowerCase();
  const dest = REMOVED_AFFILIATE_BLOG_DESTINATIONS[key] ?? "blog";
  if (dest === "blog") return "/blog";
  const guide = GUIDE_SLUGS[dest];
  return {
    pathname: "/blog/[slug]",
    params: { slug: locale === "en" ? guide.en : guide.es },
  };
}

export function isRemovedAffiliateBlogSlug(slug: string): boolean {
  return Object.prototype.hasOwnProperty.call(
    REMOVED_AFFILIATE_BLOG_DESTINATIONS,
    slug.trim().toLowerCase(),
  );
}
