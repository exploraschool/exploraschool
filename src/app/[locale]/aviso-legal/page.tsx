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
    path: "/aviso-legal",
    title: pickLocale(locale, "Aviso legal", "Legal notice"),
    description: pickLocale(
      locale,
      `Aviso legal de ${site.name}: asociación de instructores autónomos, identificación del sitio y condiciones de las reservas en Sierra Nevada.`,
      `Legal notice for ${site.name}: association of self-employed instructors, website identification and booking terms in Sierra Nevada.`,
    ),
  });
}

export default async function AvisoLegalPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const isEn = locale === "en";
  const updated = pickLocale(locale, site.legalUpdated.es, site.legalUpdated.en);

  return (
    <article className="section-padding">
      <div className="container-page max-w-3xl prose-page">
        <h1>{pickLocale(locale, "Aviso legal", "Legal notice")}</h1>
        <p className="text-sm text-muted">
          {pickLocale(locale, `Última actualización: ${updated}.`, `Last updated: ${updated}.`)}
        </p>

        <h2>{pickLocale(locale, "Actividad y nombre comercial", "Activity and trade name")}</h2>
        <p>
          {pickLocale(
            locale,
            `${site.legalName} es el nombre comercial de una asociación de instructores autónomos de esquí, snowboard y telemark en Sierra Nevada (Granada, España). Cada instructor ejerce por cuenta propia y cumple la legislación española que le corresponde: alta, obligaciones fiscales y de Seguridad Social, y la titulación o habilitación de su actividad.`,
            `${site.legalName} is the trade name of an association of self-employed ski, snowboard and telemark instructors in Sierra Nevada (Granada, Spain). Each instructor works on their own account and complies with the Spanish rules that apply to them: registration, tax and Social Security obligations, and the qualification or licence required for the activity.`,
          )}
        </p>
        <p>
          {pickLocale(
            locale,
            "La reserva se coordina a través de este sitio y del equipo de Explora. La clase la imparte el instructor asignado. El pago y la factura o el justificante de esa clase corresponden a ese instructor, según su propia situación fiscal.",
            "Bookings are coordinated through this website and the Explora team. The assigned instructor teaches the lesson. Payment and the invoice or receipt for that lesson are issued by that instructor, according to their own tax status.",
          )}
        </p>
        <ul>
          <li>
            {pickLocale(locale, "Reservas y atención: ", "Bookings and enquiries: ")}
            <a href={`mailto:${site.email}`}>{site.email}</a>
            {" · "}
            <PhoneWhatsAppLink />
          </li>
          <li>
            {pickLocale(
              locale,
              "Punto de encuentro de las clases: estación de esquí de Sierra Nevada, Borreguiles, Pradollano (18196).",
              "Lesson meeting point: Sierra Nevada ski resort, Borreguiles, Pradollano (18196).",
            )}
          </li>
        </ul>

        <h2>{pickLocale(locale, "Sitio web", "Website")}</h2>
        <p>
          {pickLocale(
            locale,
            `Este sitio web ha sido realizado y se mantiene con los datos identificativos de ${site.legalOwner.name}, que figuran a continuación a efectos de la Ley 34/2002 de servicios de la sociedad de la información. Esos datos identifican a quien ha hecho y opera la web. ${site.legalName} es el nombre con el que se prestan y coordinan las clases.`,
            `This website was created and is maintained using the identifying details of ${site.legalOwner.name}, listed below for the purposes of Spanish Law 34/2002 on information society services. Those details identify the person who made and operates the website. ${site.legalName} is the name under which lessons are provided and coordinated.`,
          )}
        </p>
        <ul>
          <li>
            {pickLocale(locale, "Nombre: ", "Name: ")}
            {site.legalOwner.name}
          </li>
          <li>
            {pickLocale(locale, "NIF: ", "Tax ID (NIF): ")}
            {site.legalOwner.nif}
          </li>
          <li>
            {pickLocale(locale, "Domicilio: ", "Address: ")}
            {`${site.legalOwner.streetAddress}, ${site.legalOwner.postalCode} ${site.legalOwner.locality} (${site.legalOwner.region})`}
          </li>
          <li>
            {pickLocale(locale, "Email: ", "Email: ")}
            <a href={`mailto:${site.legalOwner.email}`}>{site.legalOwner.email}</a>
          </li>
          <li>
            {pickLocale(locale, "Teléfono: ", "Phone: ")}
            <a href={`tel:${site.legalOwner.phone}`}>{site.legalOwner.phoneDisplay}</a>
          </li>
        </ul>

        <h2>{pickLocale(locale, "Objeto", "Purpose")}</h2>
        <p>
          {pickLocale(
            locale,
            "Este sitio informa sobre clases y el club, permite solicitar reservas y gestionar el área de alumnos. Los precios incluyen IVA. El forfait, el seguro de la estación y el alquiler de material se contratan aparte.",
            "This site describes lessons and the club, lets you request bookings and use the student area. Prices include VAT. Lift passes, resort insurance and equipment rental are arranged separately.",
          )}
        </p>
        <p>
          {pickLocale(
            locale,
            "Explora School & Club no está afiliada a Cetursa Sierra Nevada, S.A.",
            "Explora School & Club is not affiliated with Cetursa Sierra Nevada, S.A.",
          )}
        </p>

        <h2>{pickLocale(locale, "Reservas y condiciones de uso", "Bookings and terms of use")}</h2>
        <p>
          {pickLocale(
            locale,
            "Enviar una solicitud en la web no cobra nada ni cierra un contrato de pago online. Te confirmamos por email la disponibilidad, el instructor y el precio de la reserva. El pago se acuerda con el instructor asignado o con el equipo, y se abona según se indique en la confirmación.",
            "Submitting a request on the website does not charge you and is not an online payment contract. We confirm availability, the instructor and the booking price by email. Payment is arranged with the assigned instructor or the team, and is made as stated in the confirmation.",
          )}
        </p>
        <p>
          {pickLocale(
            locale,
            "Al confirmar la reserva, el servicio de la clase lo presta el instructor autónomo asignado, en regla con la legislación española. Explora coordina la solicitud, el horario y la comunicación con el cliente.",
            "When the booking is confirmed, the lesson is provided by the assigned self-employed instructor, who complies with Spanish law. Explora coordinates the request, the schedule and communication with the client.",
          )}
        </p>
        <p>
          {pickLocale(
            locale,
            "Plazos de cancelación, reembolso de la señal y cierre de estación: consulta la ",
            "Cancellation deadlines, deposit refunds and resort closure: see the ",
          )}
          <Link href="/politica-de-cancelacion">
            {pickLocale(locale, "política de cancelación", "cancellation policy")}
          </Link>
          {pickLocale(locale, ". Otras incidencias (retrasos, cambios de grupo) se explican en las ", ". Other issues (delays, group changes) are explained in the ")}
          <Link href="/preguntas-frecuentes">
            {pickLocale(locale, "preguntas frecuentes", "FAQs")}
          </Link>
          .
        </p>

        <h2>{pickLocale(locale, "Propiedad intelectual", "Intellectual property")}</h2>
        <p>
          {pickLocale(
            locale,
            "Los contenidos, diseño, marca y código de este sitio son de Explora School & Club, de quien ha realizado la web o de sus licenciantes. No está permitida su reproducción sin autorización, salvo el uso personal de la información publicada.",
            "The contents, design, brand and code of this site belong to Explora School & Club, to the person who created the website, or to their licensors. Reproduction without permission is not allowed, except for personal use of the published information.",
          )}
        </p>

        <h2>{pickLocale(locale, "Responsabilidad", "Liability")}</h2>
        <p>
          {pickLocale(
            locale,
            "Hacemos lo posible por mantener la información al día (horarios, precios, punto de encuentro). La montaña y la estación pueden cambiar las condiciones del día. Cada instructor responde de la clase que imparte. El sitio no responde del uso indebido de la web ni de los contenidos de webs de terceros (Cetursa, Google Maps, Instagram, Facebook, TripAdvisor, WhatsApp).",
            "We try to keep information current (schedules, prices, meeting point). The mountain and the resort can change the day's conditions. Each instructor is responsible for the lesson they teach. The site is not liable for misuse of the website or for third-party websites (Cetursa, Google Maps, Instagram, Facebook, TripAdvisor, WhatsApp).",
          )}
        </p>

        <h2>{isEn ? "Privacy and cookies" : "Privacidad y cookies"}</h2>
        <p>
          {pickLocale(locale, "El tratamiento de datos se describe en la ", "Personal data processing is described in the ")}
          <Link href="/politica-de-privacidad">
            {pickLocale(locale, "política de privacidad", "privacy policy")}
          </Link>
          {pickLocale(locale, " y el uso de cookies en la ", " and cookie use in the ")}
          <Link href="/politica-de-cookies">
            {pickLocale(locale, "política de cookies", "cookie policy")}
          </Link>
          .
        </p>
      </div>
    </article>
  );
}
