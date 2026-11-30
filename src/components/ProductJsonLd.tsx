import { getProductBySlug } from "@/data/products";
import { getFeaturedReviews } from "@/data/reviews";
import { site } from "@/data/site";
import { pickLocale } from "@/lib/locale";
import { productOfferSummary } from "@/lib/product-landing-copy";
import { getProductOfferRange } from "@/lib/product-offer";
import { EARLY_BIRD_DEADLINE } from "@/lib/promotions";
import { productPath, publicUrl, type IndexableProductId } from "@/lib/seo-urls";
import { getSiteUrl } from "@/lib/site-url";

type ProductJsonLdProps = {
  locale: string;
  productId: IndexableProductId;
};

function localIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function priceValidUntil(): string {
  return localIsoDate(new Date(EARLY_BIRD_DEADLINE.getTime() - 1));
}

export function ProductJsonLd({ locale, productId }: ProductJsonLdProps) {
  const product = getProductBySlug(productId);
  const path = productPath(productId);
  const range = getProductOfferRange(productId);
  if (!product || !path || !range) return null;

  const url = publicUrl(locale, path);
  const imagePath = product.image.startsWith("http") ? product.image : `${getSiteUrl()}${product.image}`;
  const name = pickLocale(locale, product.titleEs, product.titleEn);

  const offers: Record<string, unknown> = {
    "@type": "AggregateOffer",
    lowPrice: range.lowPrice,
    highPrice: range.highPrice,
    offerCount: range.offerCount,
    priceCurrency: "EUR",
    availability: "https://schema.org/InStock",
    url,
  };

  if (range.discountActive) {
    offers.priceValidUntil = priceValidUntil();
  }

  const visibleReviews = getFeaturedReviews().slice(0, 3);
  // Service (not Product) — lesson packages are not Merchant Center retail items.
  // Product/@type was triggering Search Console “Fichas de comerciantes” noise.
  const data = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name,
    description: productOfferSummary(locale, productId),
    image: imagePath,
    url,
    serviceType: pickLocale(locale, "Clases de nieve", "Snow sports lessons"),
    provider: {
      "@type": "SportsActivityLocation",
      name: site.name,
      url: getSiteUrl(),
    },
    areaServed: {
      "@type": "Place",
      name: "Sierra Nevada, Granada",
    },
    brand: {
      "@type": "Brand",
      name: site.name,
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: site.tripAdvisor.rating,
      reviewCount: site.tripAdvisor.reviewCount,
      bestRating: 5,
      worstRating: 1,
    },
    review: visibleReviews.map((review) => ({
      "@type": "Review",
      reviewBody: pickLocale(locale, review.textEs, review.textEn),
      datePublished: review.date,
      author: { "@type": "Person", name: review.author },
      reviewRating: {
        "@type": "Rating",
        ratingValue: 5,
        bestRating: 5,
        worstRating: 1,
      },
    })),
    offers,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
