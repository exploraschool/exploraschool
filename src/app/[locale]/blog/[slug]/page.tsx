import { setRequestLocale } from "next-intl/server";
import Image from "next/image";
import { notFound, permanentRedirect } from "next/navigation";
import { BackLink } from "@/components/BackLink";
import { BlogMarkdown } from "@/components/BlogMarkdown";
import { BlogViewTracker } from "@/components/BlogViewTracker";
import { Link } from "@/i18n/routing";
import { blogHref } from "@/i18n/href";
import { blogPosts, getBlogPost } from "@/data/blog";
import { editorialSeo, isListedEditorial, publicEditorialSlug } from "@/data/blog-urls";
import { pickLocale } from "@/lib/locale";
import { buildPageMetadata } from "@/lib/metadata";
import { getSiteUrl } from "@/lib/site-url";
import { localizedPath, publicUrl } from "@/lib/seo-urls";
import { media } from "@/lib/media";
import { BreadcrumbJsonLd } from "@/components/BreadcrumbJsonLd";
import { FaqJsonLd } from "@/components/FaqJsonLd";
import { BlogToc } from "@/components/blog/BlogToc";
import { BlogLessonCta } from "@/components/blog/BlogLessonCta";
import { SalesPathBar } from "@/components/SalesPathBar";
import { resolvePublicBlogPost } from "@/lib/blog-catalog";
import {
  faqFromMarkdown,
  headingsFromMarkdown,
  inferBlogDiscipline,
} from "@/lib/blog-article";
import { removedAffiliateDestination } from "@/data/removed-affiliate-blog";
import type { Metadata } from "next";

type Props = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return blogPosts.flatMap((p) =>
    Array.from(new Set([p.slug, publicEditorialSlug(p.slug, "es"), publicEditorialSlug(p.slug, "en")])).map(
      (slug) => ({ slug }),
    ),
  );
}

export const dynamicParams = true;
export const revalidate = 3600;
export const maxDuration = 60;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const resolved = await resolvePublicBlogPost(slug);
  if (!resolved || resolved.kind === "redirect" || resolved.kind === "removed-affiliate") {
    return { robots: { index: false, follow: true } };
  }
  const post = resolved.post;
  const canonicalSlug = publicEditorialSlug(post.slug, locale);
  const seo = editorialSeo(post.slug);
  return buildPageMetadata({
    locale,
    path: `/blog/${canonicalSlug}`,
    pathForLocale: (loc) => `/blog/${publicEditorialSlug(post.slug, loc)}`,
    title: pickLocale(locale, seo.seoTitleEs || post.titleEs, seo.seoTitleEn || post.titleEn),
    description: pickLocale(
      locale,
      seo.seoDescriptionEs || post.excerptEs,
      seo.seoDescriptionEn || post.excerptEn,
    ),
    ogImage: post.coverImage,
    ogImageAlt: pickLocale(locale, post.coverAltEs, post.coverAltEn),
    ogType: "article",
    publishedTime: post.date,
    modifiedTime: post.date,
  });
}

export default async function BlogPostPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const resolved = await resolvePublicBlogPost(slug);
  if (!resolved) notFound();

  if (resolved.kind === "redirect") {
    permanentRedirect(localizedPath(locale, resolved.href));
  }

  if (resolved.kind === "removed-affiliate") {
    permanentRedirect(localizedPath(locale, removedAffiliateDestination(slug, locale)));
  }

  if (resolved.kind !== "guide") notFound();
  const post = resolved.post;
  const canonicalSlug = publicEditorialSlug(post.slug, locale);
  if (slug !== canonicalSlug) {
    permanentRedirect(
      localizedPath(locale, { pathname: "/blog/[slug]", params: { slug: canonicalSlug } }),
    );
  }
  const content = pickLocale(locale, post.contentEs, post.contentEn);
  const related = post.relatedSlugs
    .map((s) => getBlogPost(s))
    .filter((p): p is NonNullable<typeof p> => p != null && isListedEditorial(p.slug));
  const tocItems = headingsFromMarkdown(content);
  const editorialFaqs = faqFromMarkdown(content);
  const discipline = inferBlogDiscipline(`${post.slug} ${post.titleEs} ${post.titleEn} ${content}`);

  const postTitle = pickLocale(locale, post.titleEs, post.titleEn);
  const siteUrl = getSiteUrl();
  const articleLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: postTitle,
    description: pickLocale(locale, post.excerptEs, post.excerptEn),
    image: `${siteUrl}${post.coverImage}`,
    datePublished: post.date,
    dateModified: post.date,
    author: {
      "@type": "Organization",
      name: post.author,
      url: siteUrl,
    },
    publisher: {
      "@type": "Organization",
      name: "Explora School & Club",
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}${media.logo}`,
      },
    },
    isPartOf: {
      "@type": "WebSite",
      name: "Explora School & Club",
      url: siteUrl,
    },
    about: {
      "@type": "Thing",
      name: "Ski and snowboard lessons in Sierra Nevada",
    },
    mainEntityOfPage: publicUrl(locale, `/blog/${canonicalSlug}`),
    inLanguage: locale === "en" ? "en-GB" : "es-ES",
  };

  return (
    <>
      <BlogViewTracker slug={post.slug} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }}
      />
      <FaqJsonLd items={editorialFaqs} />
      <BreadcrumbJsonLd
        locale={locale}
        items={[
          { name: "Blog", path: "/blog" },
          { name: postTitle, path: `/blog/${canonicalSlug}` },
        ]}
      />

      <section className="page-header">
        <div className="container-page">
          <BackLink href="/blog">
            {pickLocale(locale, "Volver al blog", "Back to blog")}
          </BackLink>
          <time className="mt-4 block text-xs font-medium uppercase tracking-wider text-oro">
            {new Date(post.date).toLocaleDateString(locale === "en" ? "en-GB" : "es-ES")}
          </time>
          <h1 className="page-title mt-2 sm:mt-2.5">
            {pickLocale(locale, post.titleEs, post.titleEn)}
          </h1>
          <p className="mt-3 max-w-2xl text-muted">
            {pickLocale(locale, post.excerptEs, post.excerptEn)}
          </p>
          {[
            "gafas-esqui-snowboard-sierra-nevada",
            "ski-goggles-sierra-nevada",
            "que-llevar-esqui-sierra-nevada",
            "what-to-pack-skiing-sierra-nevada",
            "seguridad-esqui-snowboard-sierra-nevada",
            "ski-snowboard-safety-sierra-nevada",
            "forfait-sierra-nevada-guia-compra",
            "sierra-nevada-lift-pass-guide",
            "primera-vez-esqui-sierra-nevada",
            "first-time-skiing-sierra-nevada",
          ].includes(canonicalSlug) ? (
            <div className="mt-6 max-w-2xl">
              <SalesPathBar locale={locale} />
            </div>
          ) : null}
        </div>
      </section>

      <div className="container-page content-narrow -mt-2 sm:-mt-4">
        <div className="relative aspect-[16/9] overflow-hidden rounded-xl">
          <Image
            src={post.coverImage}
            alt={pickLocale(locale, post.coverAltEs, post.coverAltEn)}
            fill
            priority
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 720px"
          />
        </div>
      </div>

      <article className="section-padding pt-8 sm:pt-10">
        <div className="container-page content-narrow">
          <div className="mb-10">
            <BlogToc items={tocItems} locale={locale} />
          </div>
          <BlogMarkdown content={content} locale={locale} />

          <div className="mt-12">
            <BlogLessonCta locale={locale} discipline={discipline} />
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="section-padding pt-0">
          <div className="container-page content-narrow">
            <h2 className="font-display text-2xl font-semibold">
              {pickLocale(locale, "También te puede interesar", "You may also like")}
            </h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  href={blogHref(publicEditorialSlug(r.slug, locale))}
                  className="group block overflow-hidden rounded-xl border border-hielo/8 transition-colors hover:border-hielo/30"
                >
                  <div className="relative aspect-[16/10]">
                    <Image
                      src={r.coverImage}
                      alt={pickLocale(locale, r.coverAltEs, r.coverAltEn)}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      sizes="(max-width: 640px) 100vw, 240px"
                    />
                  </div>
                  <p className="p-3 text-sm font-semibold leading-snug group-hover:text-accent">
                    {pickLocale(locale, r.titleEs, r.titleEn)}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
