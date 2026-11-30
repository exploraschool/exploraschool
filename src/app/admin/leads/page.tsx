import Link from "next/link";
import type { Query } from "firebase-admin/firestore";
import { AdminPagination } from "@/components/admin/AdminPagination";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTrashButton } from "@/components/admin/AdminTrashButton";
import { requireAdminPanel } from "@/lib/admin-workspace";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import type { MarketingContact } from "@/lib/marketing-contacts";

type SearchParams = Promise<{ source?: string; page?: string }>;

const PAGE_SIZE = 20;

function parsePage(raw: string | undefined): number {
  const n = Number.parseInt(raw ?? "1", 10);
  if (!Number.isFinite(n) || n < 1) return 1;
  return n;
}

function hrefForContacts(source: string, page: number): string {
  const params = new URLSearchParams();
  if (source !== "all") params.set("source", source);
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return qs ? `/admin/leads?${qs}` : "/admin/leads";
}

async function countQuery(query: Query): Promise<number> {
  const snap = await query.count().get();
  return snap.data().count;
}

export default async function AdminContactsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await requireAdminPanel();

  const params = await searchParams;
  const sourceFilter =
    params.source === "booking" || params.source === "contact" ? params.source : "all";
  let page = parsePage(params.page);

  let emails: MarketingContact[] = [];
  let emailCounts = { all: 0, booking: 0, contact: 0 };
  let totalForFilter = 0;
  let totalPages = 1;

  if (isAdminConfigured()) {
    const db = getAdminDb();
    if (db) {
      const [allCount, bookingCount, contactCount] = await Promise.all([
        countQuery(db.collection("marketingContacts")),
        countQuery(db.collection("marketingContacts").where("sources", "array-contains", "booking")),
        countQuery(db.collection("marketingContacts").where("sources", "array-contains", "contact")),
      ]);

      emailCounts = { all: allCount, booking: bookingCount, contact: contactCount };

      const base = db.collection("marketingContacts");
      totalForFilter =
        sourceFilter === "booking"
          ? bookingCount
          : sourceFilter === "contact"
            ? contactCount
            : allCount;

      totalPages = Math.max(1, Math.ceil(totalForFilter / PAGE_SIZE));
      if (page > totalPages) page = totalPages;

      let listQuery: Query = base.orderBy("lastSeenAt", "desc");
      if (sourceFilter === "booking") {
        listQuery = base.where("sources", "array-contains", "booking").orderBy("lastSeenAt", "desc");
      } else if (sourceFilter === "contact") {
        listQuery = base.where("sources", "array-contains", "contact").orderBy("lastSeenAt", "desc");
      }

      if (page === 1) {
        const snapshot = await listQuery.limit(PAGE_SIZE).get();
        emails = snapshot.docs.map((doc) => doc.data() as MarketingContact);
      } else {
        const skipCount = (page - 1) * PAGE_SIZE;
        const cursorSnap = await listQuery.limit(skipCount).get();
        const cursor = cursorSnap.docs[cursorSnap.docs.length - 1];
        if (cursor) {
          const snapshot = await listQuery.startAfter(cursor).limit(PAGE_SIZE).get();
          emails = snapshot.docs.map((doc) => doc.data() as MarketingContact);
        }
      }
    }
  }

  const exportHref =
    sourceFilter === "all"
      ? "/api/admin/marketing/export"
      : `/api/admin/marketing/export?source=${sourceFilter}`;

  return (
    <AdminShell
      active="leads"
      title="Contactos"
      description="Emails y teléfonos de reservas y formularios, listos para futuras newsletters."
      actions={
        <a
          href={exportHref}
          className="rounded-full border border-hielo/15 bg-white px-3 py-1.5 text-xs font-semibold text-hielo hover:border-hielo/30 sm:px-3.5 sm:py-2"
        >
          Exportar CSV
        </a>
      }
    >
      {!isAdminConfigured() ? (
        <p className="mb-6 rounded-2xl border border-oro/30 bg-oro/10 px-4 py-3 text-sm text-pizarra">
          Firebase Admin no configurado. Configura FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL y
          FIREBASE_PRIVATE_KEY en Vercel.
        </p>
      ) : null}

      <div className="mb-4 grid grid-cols-3 gap-2 sm:mb-6 sm:gap-3">
        <div className="rounded-xl border border-hielo/10 bg-white p-3 shadow-[0_2px_16px_rgba(10,18,25,0.04)] sm:rounded-2xl sm:p-4">
          <p className="text-[0.62rem] font-semibold uppercase tracking-wider text-muted sm:text-xs">
            Total únicos
          </p>
          <p className="mt-0.5 font-display text-xl font-semibold text-pizarra sm:text-3xl">
            {emailCounts.all}
          </p>
        </div>
        <div className="rounded-xl border border-hielo/10 bg-white p-3 shadow-[0_2px_16px_rgba(10,18,25,0.04)] sm:rounded-2xl sm:p-4">
          <p className="text-[0.62rem] font-semibold uppercase tracking-wider text-muted sm:text-xs">
            De reservas
          </p>
          <p className="mt-0.5 font-display text-xl font-semibold text-hielo sm:text-3xl">
            {emailCounts.booking}
          </p>
        </div>
        <div className="rounded-xl border border-hielo/10 bg-white p-3 shadow-[0_2px_16px_rgba(10,18,25,0.04)] sm:rounded-2xl sm:p-4">
          <p className="text-[0.62rem] font-semibold uppercase tracking-wider text-muted sm:text-xs">
            De contacto
          </p>
          <p className="mt-0.5 font-display text-xl font-semibold text-oro sm:text-3xl">
            {emailCounts.contact}
          </p>
        </div>
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {(
          [
            { id: "all" as const, label: "Todos", href: "/admin/leads" },
            { id: "booking" as const, label: "Solo reservas", href: "/admin/leads?source=booking" },
            { id: "contact" as const, label: "Solo contacto", href: "/admin/leads?source=contact" },
          ] as const
        ).map((filter) => {
          const active = sourceFilter === filter.id;
          return (
            <Link
              key={filter.id}
              href={filter.href}
              className={`rounded-full px-3.5 py-2 text-sm font-semibold transition ${
                active
                  ? "bg-pizarra text-nieve"
                  : "border border-hielo/15 bg-white text-pizarra hover:border-hielo/30"
              }`}
            >
              {filter.label}
            </Link>
          );
        })}
      </div>

      {totalForFilter === 0 ? (
        <div className="rounded-2xl border border-dashed border-hielo/20 bg-white px-6 py-14 text-center">
          <p className="font-display text-xl font-semibold text-pizarra">Aún no hay contactos</p>
          <p className="mt-2 text-sm text-muted">
            Se añaden solos cuando llega una reserva o un mensaje de contacto.
          </p>
        </div>
      ) : emails.length === 0 ? (
        <p className="text-sm text-muted">No hay contactos en este filtro.</p>
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-hielo/10 bg-white shadow-[0_2px_16px_rgba(10,18,25,0.04)]">
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-hielo/10 bg-nieve/80 text-xs uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Email</th>
                    <th className="px-4 py-3 font-semibold">Nombre</th>
                    <th className="px-4 py-3 font-semibold">Teléfono</th>
                    <th className="px-4 py-3 font-semibold">Origen</th>
                    <th className="px-4 py-3 font-semibold">Reservas</th>
                    <th className="px-4 py-3 font-semibold">Última vez</th>
                    <th className="px-4 py-3 font-semibold">
                      <span className="sr-only">Acciones</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hielo/8">
                  {emails.map((contact) => (
                    <tr key={contact.email} className="hover:bg-frost/10">
                      <td className="px-4 py-3">
                        <a href={`mailto:${contact.email}`} className="font-medium text-hielo hover:underline">
                          {contact.email}
                        </a>
                      </td>
                      <td className="px-4 py-3 text-pizarra">{contact.name || "—"}</td>
                      <td className="px-4 py-3 text-muted">
                        {contact.phone ? (
                          <a href={`tel:${contact.phone}`} className="hover:text-hielo hover:underline">
                            {contact.phone}
                          </a>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {(contact.sources ?? []).map((source) => (
                            <span
                              key={source}
                              className={`rounded-full px-2 py-0.5 text-[0.65rem] font-semibold ${
                                source === "booking"
                                  ? "bg-hielo/10 text-hielo"
                                  : "bg-oro/15 text-pizarra"
                              }`}
                            >
                              {source === "booking" ? "Reserva" : "Contacto"}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-semibold text-pizarra">
                        {contact.bookingCount ?? 0}
                      </td>
                      <td className="px-4 py-3 text-muted">
                        {contact.lastSeenAt
                          ? new Date(contact.lastSeenAt).toLocaleString("es-ES")
                          : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <AdminTrashButton
                          deleteUrl={`/api/admin/marketing/contacts/${encodeURIComponent(contact.email)}`}
                          label={contact.email}
                          confirmMessage={`¿Eliminar el contacto «${contact.email}»?`}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="border-t border-hielo/8 px-4 py-3 text-xs text-muted">
              Listado para futuras newsletters. No se envía publicidad automáticamente.
            </p>
          </div>
          <AdminPagination
            page={page}
            totalPages={totalPages}
            totalItems={totalForFilter}
            pageSize={PAGE_SIZE}
            hrefForPage={(nextPage) => hrefForContacts(sourceFilter, nextPage)}
            itemLabel={{ singular: "contacto", plural: "contactos" }}
          />
        </>
      )}
    </AdminShell>
  );
}
