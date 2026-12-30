import { setRequestLocale } from "next-intl/server";
import { site } from "@/data/site";
import { pickLocale } from "@/lib/locale";
import { buildPageMetadata } from "@/lib/metadata";
import { PhoneWhatsAppLink } from "@/components/PhoneWhatsAppLink";
import { Link } from "@/i18n/routing";
import type { Metadata } from "next";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata({
    locale,
    path: "/politica-de-cancelacion",
    title: pickLocale(locale, "Política de cancelación", "Cancellation policy"),
    description: pickLocale(
      locale,
      `Política de cancelación de ${site.name}: reembolso de la señal, cambio de fechas y cierre de Sierra Nevada.`,
      `Cancellation policy for ${site.name}: deposit refunds, date changes and Sierra Nevada resort closure.`,
    ),
  });
}

export default async function CancellationPolicyPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <article className="section-padding">
      <div className="container-page max-w-3xl prose-page">
        <h1>{pickLocale(locale, "Política de cancelación", "Cancellation policy")}</h1>
        <p className="text-sm text-muted">
          {pickLocale(
            locale,
            `Última actualización: ${site.legalUpdated.es}.`,
            `Last updated: ${site.legalUpdated.en}.`,
          )}
        </p>

        <p>
          {pickLocale(
            locale,
            `Queremos ofrecerte transparencia y flexibilidad con tu reserva de clases en Sierra Nevada. Las reservas las coordina el equipo de ${site.name}. La clase la imparte el instructor autónomo asignado.`,
            `We want to offer you full transparency and flexibility regarding your booking. Bookings are coordinated by the ${site.name} team. The lesson is taught by the assigned self-employed instructor.`,
          )}
        </p>

        <h2>{pickLocale(locale, "Plazos y reembolsos", "Deadlines and refunds")}</h2>
        <ul>
          <li>
            {pickLocale(
              locale,
              "Hasta 15 días antes del inicio de la primera clase (incluido el día 15): reembolso del 100 % de la señal, o cambio de fechas gratuito.",
              "Up to 15 days before start: 100% refund of the deposit (or full free date modification).",
            )}
          </li>
          <li>
            {pickLocale(
              locale,
              "Entre 14 y 7 días antes del inicio: reembolso del 50 % de la señal.",
              "Between 14 and 7 days before start: 50% refund of the deposit.",
            )}
          </li>
          <li>
            {pickLocale(
              locale,
              "Menos de 7 días antes del inicio: no reembolsable, porque los instructores quedan reservados en exclusiva para tu familia.",
              "Less than 7 days before start: Non-refundable, as instructors are reserved exclusively for your family.",
            )}
          </li>
        </ul>

        <h2>{pickLocale(locale, "Clima y cierre de estación", "Weather and resort closure")}</h2>
        <p>
          {pickLocale(
            locale,
            "Si Sierra Nevada cierra por mal tiempo o fuerza mayor, se reembolsa o se reprograma el 100 % de las clases no disfrutadas.",
            "If Sierra Nevada resort closes due to adverse weather or force majeure, 100% of the unused lessons will be refunded or rescheduled.",
          )}
        </p>

        <h2>{pickLocale(locale, "Cómo cancelar o cambiar fechas", "How to cancel or change dates")}</h2>
        <p>
          {pickLocale(
            locale,
            "Escríbenos o llámanos con el nombre de la reserva y las fechas. Te confirmamos el reembolso o el nuevo horario por email.",
            "Write or call us with the booking name and dates. We confirm the refund or the new schedule by email.",
          )}
        </p>
        <p>
          <a href={`mailto:${site.email}`}>{site.email}</a>
          {" · "}
          <PhoneWhatsAppLink />
        </p>

        <p>
          {pickLocale(locale, "Más condiciones de uso en el ", "More terms of use in the ")}
          <Link href="/aviso-legal">{pickLocale(locale, "aviso legal", "legal notice")}</Link>
          .
        </p>
      </div>
    </article>
  );
}
