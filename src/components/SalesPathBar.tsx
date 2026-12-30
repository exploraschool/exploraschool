import { Link } from "@/i18n/routing";
import { site } from "@/data/site";
import { pickLocale } from "@/lib/locale";
import { FULL_DAY_HOURLY_EUR } from "@/lib/lesson-pricing";

type Props = {
  locale: string;
  /** Hide the rates link on the rates page itself. */
  showRates?: boolean;
};

export function SalesPathBar({ locale, showRates = true }: Props) {
  return (
    <div className="rounded-2xl border border-hielo/12 bg-white px-4 py-4 shadow-[0_8px_24px_rgba(10,18,25,0.05)] sm:px-5">
      <p className="text-sm font-semibold text-pizarra">
        {pickLocale(
          locale,
          `Desde ${FULL_DAY_HOURLY_EUR} €/h en Full Day · IVA incluido · sin pago por adelantado`,
          `From €${FULL_DAY_HOURLY_EUR}/h on a Full Day · VAT included · no upfront payment`,
        )}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link href="/reserva" className="btn-primary !w-auto">
          {pickLocale(locale, "Reservar clases", "Book lessons")}
        </Link>
        {showRates ? (
          <Link href="/tarifas" className="btn-secondary !w-auto">
            {pickLocale(locale, "Ver tarifas", "See rates")}
          </Link>
        ) : (
          <Link href="/clases" className="btn-secondary !w-auto">
            {pickLocale(locale, "Elegir clase", "Choose a lesson")}
          </Link>
        )}
        <a
          href={site.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary !w-auto"
        >
          WhatsApp
        </a>
      </div>
    </div>
  );
}
