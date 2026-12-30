import { setRequestLocale } from "next-intl/server";
import { BookingCheckout } from "@/components/cart/BookingCheckout";
import { media } from "@/lib/media";
import { pickLocale } from "@/lib/locale";
import { buildPageMetadata } from "@/lib/metadata";
import { BreadcrumbJsonLd } from "@/components/BreadcrumbJsonLd";
import { SalesPathBar } from "@/components/SalesPathBar";
import type { Metadata } from "next";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata({
    locale,
    path: "/reserva",
    title: pickLocale(
      locale,
      "Reservar clases de esquí, snowboard y telemark",
      "Book ski, snowboard and telemark lessons",
    ),
    description: pickLocale(
      locale,
      "Reserva clases de esquí, snowboard o telemark en Sierra Nevada. Elige fechas y personas y envía tu solicitud online, sin pago por adelantado.",
      "Book ski, snowboard or telemark lessons in Sierra Nevada. Choose dates and group size and send your request online, with no upfront payment.",
    ),
    ogImage: media.clasesHero.src,
    ogImageAlt: pickLocale(
      locale,
      "Reservar clases de Explora School en Sierra Nevada",
      "Book Explora School lessons in Sierra Nevada",
    ),
  });
}

export default async function ReservaPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <BreadcrumbJsonLd
        locale={locale}
        items={[
          {
            name: pickLocale(locale, "Reservar", "Book"),
            path: "/reserva",
          },
        ]}
      />
      <section className="section-padding pb-8 sm:pb-12">
        <div className="container-page">
          <div className="mb-6 max-w-2xl">
            <h1 className="page-title">
              {pickLocale(locale, "Reserva tus clases", "Book your lessons")}
            </h1>
            <p className="page-lead mt-3">
              {pickLocale(
                locale,
                "Elige clase, fecha y personas. Enviamos la solicitud sin pago por adelantado y te confirmamos por email.",
                "Choose lesson, date and group size. Send the request with no upfront payment and we confirm by email.",
              )}
            </p>
          </div>
          <div className="mb-8">
            <SalesPathBar locale={locale} />
          </div>
          <BookingCheckout />
        </div>
      </section>
    </>
  );
}
