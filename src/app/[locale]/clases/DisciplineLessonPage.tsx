import { getDisciplineBySlug, type MainDisciplineId } from "@/data/disciplines";
import { DISCIPLINE_AEO } from "@/data/landing-aeo";
import Image from "next/image";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { CTASection } from "@/components/CTASection";
import { BackLink } from "@/components/BackLink";
import { DisciplineModalities } from "@/components/DisciplineModalities";
import { DisciplineProducts } from "@/components/cart/DisciplineProducts";
import { LandingAnswerBlocks } from "@/components/LandingAnswerBlocks";
import { LandingFaqSection } from "@/components/LandingFaqSection";
import { Reveal } from "@/components/Reveal";
import { Link } from "@/i18n/routing";
import { pickLocale } from "@/lib/locale";
import { buildPageMetadata } from "@/lib/metadata";
import { BreadcrumbJsonLd } from "@/components/BreadcrumbJsonLd";
import { SalesPathBar } from "@/components/SalesPathBar";
import { disciplinePath } from "@/lib/seo-urls";
import type { Metadata } from "next";

const disciplinesWithModalities: MainDisciplineId[] = ["esqui", "snowboard"];

const SEO_TITLES: Record<string, { es: string; en: string }> = {
  esqui: {
    es: "Clases de esquí en Sierra Nevada",
    en: "Ski lessons in Sierra Nevada",
  },
  snowboard: {
    es: "Clases de snowboard en Sierra Nevada",
    en: "Snowboard lessons in Sierra Nevada",
  },
  telemark: {
    es: "Clases de telemark en Sierra Nevada",
    en: "Telemark lessons in Sierra Nevada",
  },
  "esqui-adaptado": {
    es: "Esquí adaptado en Sierra Nevada",
    en: "Adaptive ski lessons in Sierra Nevada",
  },
  ninos: {
    es: "Clases de esquí para niños Sierra Nevada",
    en: "Kids ski lessons in Sierra Nevada",
  },
};

const PAGE_TITLES: Record<string, { es: string; en: string }> = {
  esqui: { es: "Clases de esquí en Sierra Nevada", en: "Ski lessons in Sierra Nevada" },
  snowboard: { es: "Clases de snowboard en Sierra Nevada", en: "Snowboard lessons in Sierra Nevada" },
  telemark: { es: "Clases de telemark", en: "Telemark lessons" },
  "esqui-adaptado": { es: "Esquí adaptado", en: "Adaptive skiing" },
  ninos: { es: "Clases para niños en Sierra Nevada", en: "Kids lessons in Sierra Nevada" },
};

export async function disciplineMetadata(locale: string, id: MainDisciplineId): Promise<Metadata> {
  const d = getDisciplineBySlug(id);
  if (!d) return {};
  const seo = SEO_TITLES[d.id];
  return buildPageMetadata({
    locale,
    path: disciplinePath(d.id),
    title: seo
      ? pickLocale(locale, seo.es, seo.en)
      : pickLocale(locale, d.nameEs, d.nameEn),
    description: pickLocale(locale, d.descriptionEs, d.descriptionEn),
    ogImage: d.image,
    ogImageAlt: pickLocale(
      locale,
      `${d.nameEs} en Sierra Nevada`,
      `${d.nameEn} in Sierra Nevada`,
    ),
  });
}

export async function DisciplineLessonPage({
  locale,
  id,
}: {
  locale: string;
  id: MainDisciplineId;
}) {
  setRequestLocale(locale);
  const d = getDisciplineBySlug(id);
  if (!d) notFound();

  const aeo = DISCIPLINE_AEO[d.id];
  const showModalities = disciplinesWithModalities.includes(d.id);
  const isEsquiPage = d.id === "esqui";
  const isSnowboardPage = d.id === "snowboard";
  const path = disciplinePath(d.id);

  const heading = pickLocale(
    locale,
    PAGE_TITLES[d.id]?.es ?? d.nameEs,
    PAGE_TITLES[d.id]?.en ?? d.nameEn,
  );

  const lead = pickLocale(locale, aeo.leadEs, aeo.leadEn);

  return (
    <>
      <BreadcrumbJsonLd
        locale={locale}
        items={[
          { name: pickLocale(locale, "Clases", "Lessons"), path: "/clases" },
          { name: heading, path },
        ]}
      />
      <section className="relative overflow-hidden border-b border-hielo/10 bg-white">
        <div className="container-page grid items-center gap-8 py-10 sm:py-12 md:grid-cols-2 md:gap-12 md:py-16">
          <div>
            <BackLink href="/clases">
              {pickLocale(locale, "Todas las clases", "All lessons")}
            </BackLink>
            <h1 className="page-title mt-4">{heading}</h1>
            <p className="page-lead">{lead}</p>
            <p className="mt-4 text-sm text-muted">
              <Link href="/como-llegar" className="font-semibold text-hielo underline decoration-hielo/25 underline-offset-2 hover:decoration-hielo">
                {pickLocale(locale, "Cómo llegar y punto de encuentro", "Getting here and meeting point")}
              </Link>
              {" · "}
              <Link href="/tarifas" className="font-semibold text-hielo underline decoration-hielo/25 underline-offset-2 hover:decoration-hielo">
                {pickLocale(locale, "Tarifas", "Rates")}
              </Link>
              {" · "}
              <Link href="/preguntas-frecuentes" className="font-semibold text-hielo underline decoration-hielo/25 underline-offset-2 hover:decoration-hielo">
                FAQ
              </Link>
            </p>
            {isEsquiPage ? (
              <p className="mt-3 text-sm">
                <Link href="/clases/snowboard" className="font-semibold text-accent hover:underline">
                  {pickLocale(locale, "Ver también clases de snowboard →", "See snowboard lessons too →")}
                </Link>
              </p>
            ) : null}
            {isSnowboardPage ? (
              <p className="mt-3 text-sm">
                <Link href="/clases/esqui" className="font-semibold text-accent hover:underline">
                  {pickLocale(locale, "Ver también clases de esquí →", "See ski lessons too →")}
                </Link>
              </p>
            ) : null}
            <div className="mt-8 flex flex-wrap gap-2">
              <a href="#clases-disponibles" className="btn-primary inline-flex !w-auto">
                {pickLocale(locale, "Ver clases y reservar", "See lessons and book")}
              </a>
              <Link href="/reserva" className="btn-secondary inline-flex !w-auto">
                {pickLocale(locale, "Ir a mi reserva", "Go to my booking")}
              </Link>
            </div>
            <div className="mt-5">
              <SalesPathBar locale={locale} />
            </div>
          </div>
          <div className="relative aspect-[16/10] overflow-hidden rounded-2xl shadow-xl">
            <Image
              src={d.image}
              alt={pickLocale(
                locale,
                `Clases de ${d.nameEs.toLowerCase()} con Explora School en Sierra Nevada`,
                `${d.nameEn} lessons with Explora School in Sierra Nevada`,
              )}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
              priority
            />
          </div>
        </div>
      </section>

      <LandingAnswerBlocks locale={locale} sections={aeo.sections} className="section-padding bg-nieve" />

      {showModalities && <DisciplineModalities locale={locale} parentId={d.id} />}

      <section id="clases-disponibles" className="section-padding scroll-target bg-white">
        <div className="container-page">
          <Reveal>
            <h2 className="section-title">
              {pickLocale(locale, "Clases disponibles", "Available lessons")}
            </h2>
            <p className="section-intro mt-3">
              {pickLocale(locale, "Selecciona un formato y añádelo a tu reserva.", "Select a format and add it to your booking.")}
            </p>
          </Reveal>
          <div className="mt-8">
            <DisciplineProducts
              locale={locale}
              disciplineId={d.id}
              alsoIncludeDisciplineIds={d.id === "esqui" ? ["snowboard"] : undefined}
            />
          </div>
        </div>
      </section>

      <LandingFaqSection
        locale={locale}
        faqs={aeo.faqs}
        links={aeo.links}
        className="section-padding bg-nieve"
      />

      <CTASection locale={locale} onClassesPage />
    </>
  );
}
