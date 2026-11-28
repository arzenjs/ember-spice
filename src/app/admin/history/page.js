import Link from "next/link";
import { Search } from "lucide-react";
import { HISTORY_STATUSES, STATUS_LABELS } from "@/lib/status";
import { searchReservations } from "@/server/reservations";
import { requireUser } from "@/server/session";
import InternalShell from "@/components/staff/InternalShell";
import ReservationList from "@/components/staff/ReservationList";
import { buttonStyles } from "@/components/ui/Button";
import { inputClass } from "@/components/ui/Field";

export const metadata = { title: "Admin · Reservation history", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const first = (v) => (Array.isArray(v) ? v[0] : v);

export default async function AdminHistoryPage({ searchParams }) {
  const user = await requireUser(["admin"]); // history is admin-only, checked on the server
  const params = await searchParams;

  const filters = {
    q: String(first(params.q) ?? "").trim(),
    status: first(params.status) ?? "",
    from: first(params.from) ?? "",
    to: first(params.to) ?? "",
  };

  // Server-side filtering and paging: the whole history is never loaded at once.
  const result = await searchReservations({ scope: "history", ...filters, page: first(params.page) });

  const label = "mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-sand";
  const pageHref = (p) =>
    `/admin/history?${new URLSearchParams({
      ...Object.fromEntries(Object.entries(filters).filter(([, value]) => value)),
      page: String(p),
    })}`;

  return (
    <InternalShell user={user}>
      <h1 className="font-display text-3xl sm:text-4xl">Reservation history</h1>
      <p className="mt-2 text-sand">Completed, cancelled and no-show bookings. These records are kept permanently and no longer appear in the active list.</p>

      <form method="get" role="search" className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2"><label htmlFor="q" className={label}>Search</label>
          <input id="q" name="q" defaultValue={filters.q} placeholder="Reference, name, phone or email" className={inputClass} /></div>
        <div><label htmlFor="status" className={label}>Status</label>
          <select id="status" name="status" defaultValue={filters.status} className={inputClass}>
            <option value="">All history</option>
            {HISTORY_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
          </select></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label htmlFor="from" className={label}>From</label><input id="from" type="date" name="from" defaultValue={filters.from} className={inputClass} /></div>
          <div><label htmlFor="to" className={label}>To</label><input id="to" type="date" name="to" defaultValue={filters.to} className={inputClass} /></div>
        </div>
        <div className="flex gap-3 sm:col-span-2 lg:col-span-4">
          <button className={buttonStyles("primary")}><Search size={16} aria-hidden="true" /> Apply filters</button>
          <Link href="/admin/history" className={buttonStyles("secondary")}>Reset</Link>
        </div>
      </form>

      <p className="mt-8 text-sm text-sand">{result.total} historical reservation{result.total === 1 ? "" : "s"} matching.</p>
      <div className="mt-4">
        <ReservationList
          reservations={result.items}
          role={user.role}
          showDate
          readOnly
          emptyMessage="No historical reservations match these filters."
        />
      </div>

      {result.pageCount > 1 && (
        <nav aria-label="Pagination" className="mt-6 flex items-center justify-between text-sm text-sand">
          {result.page > 1 ? <Link className="underline" href={pageHref(result.page - 1)}>← Previous page</Link> : <span />}
          <span>Page {result.page} of {result.pageCount}</span>
          {result.page < result.pageCount ? <Link className="underline" href={pageHref(result.page + 1)}>Next page →</Link> : <span />}
        </nav>
      )}
    </InternalShell>
  );
}