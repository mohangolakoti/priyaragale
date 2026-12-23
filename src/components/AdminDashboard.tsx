"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Ticket,
  IndianRupee,
  CheckCircle2,
  Clock,
  Download,
  Search,
  RefreshCw,
  Mail,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from "lucide-react";
import { EVENT_INFO, formatINR } from "@/lib/constants";
import type { AdminStats, TicketRow } from "@/types/database";

interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

interface DashboardResponse {
  stats: AdminStats;
  tickets: TicketRow[];
  pagination: PaginationMeta;
}

function formatTime(iso: string | null): string {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("en-IN", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(new Date(iso));
  } catch {
    return "—";
  }
}

export function AdminDashboard() {
  const [search, setSearch] = useState("");
  const [tier, setTier] = useState("all");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    pageSize: 25,
    total: 0,
    totalPages: 1,
  });
  const [stats, setStats] = useState<AdminStats>({
    totalTickets: 0,
    revenue: 0,
    platformFees: 0,
    checkedIn: 0,
    remaining: 0,
  });
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [resendingOrderId, setResendingOrderId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set("search", search.trim());
      if (tier !== "all") qs.set("tier", tier);
      if (status !== "all") qs.set("status", status);
      qs.set("page", String(page));
      qs.set("pageSize", "25");

      const res = await fetch(`/api/admin/tickets?${qs.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) {
        throw new Error("Could not load tickets.");
      }
      const data = (await res.json()) as DashboardResponse;
      setStats(data.stats);
      setTickets(data.tickets);
      if (data.pagination) {
        setPagination(data.pagination);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load data.");
    } finally {
      setLoading(false);
    }
  }, [search, tier, status, page]);

  async function handleResendEmail(orderId: string) {
    setResendingOrderId(orderId);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(
        `/api/admin/orders/${encodeURIComponent(orderId)}/resend`,
        { method: "POST" }
      );
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        email?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not resend email.");
        return;
      }
      setNotice(`Ticket email resent to ${data.email ?? "buyer"}.`);
    } catch {
      setError("Network error while resending email.");
    } finally {
      setResendingOrderId(null);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTickets();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchTickets]);

  const exportUrl = `/api/admin/export?${new URLSearchParams({
    ...(search.trim() ? { search: search.trim() } : {}),
    tier,
    status,
  }).toString()}`;

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md border-b border-outline-variant pb-gutter-lg">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-on-surface">
            Ticket &amp; Check-in Dashboard
          </h1>
          <p className="font-body text-body-md text-on-surface-muted">
            {EVENT_INFO.fullTitle} • {EVENT_INFO.dates} • {EVENT_INFO.location}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={fetchTickets}
            aria-label="Refresh tickets"
            className="inline-flex items-center justify-center rounded-full border border-gold p-2.5 text-on-surface hover:bg-gold/15 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>

          <a
            href={exportUrl}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-gold text-on-secondary border border-gold-light px-gutter-xl py-2.5 font-label text-label-lg hover:bg-gold-light shadow-sm transition-colors shrink-0"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            Export CSV
          </a>
        </div>
      </div>

      {/* Stat Cards */}
      <section aria-label="Event Metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
        <div className="rounded-lg border border-gold/70 bg-white p-gutter-lg flex flex-col gap-1 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="font-body text-body-md text-on-surface-muted">
              Total Tickets
            </span>
            <Ticket className="w-5 h-5 text-maroon" aria-hidden="true" />
          </div>
          <span className="font-headline text-headline-lg text-maroon tabular-nums">
            {stats.totalTickets}
          </span>
        </div>

        <div className="rounded-lg border border-gold/70 bg-white p-gutter-lg flex flex-col gap-1 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="font-body text-body-md text-on-surface-muted">
              Revenue
            </span>
            <IndianRupee className="w-5 h-5 text-maroon" aria-hidden="true" />
          </div>
          <span className="font-headline text-headline-lg text-maroon tabular-nums">
            {formatINR(stats.revenue)}
          </span>
          <span className="font-body text-xs text-on-surface-muted tabular-nums">
            incl. {formatINR(stats.platformFees)} platform fees
          </span>
        </div>

        <div className="rounded-lg border border-gold/70 bg-white p-gutter-lg flex flex-col gap-1 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="font-body text-body-md text-on-surface-muted">
              Checked In
            </span>
            <CheckCircle2 className="w-5 h-5 text-success" aria-hidden="true" />
          </div>
          <span className="font-headline text-headline-lg text-success tabular-nums">
            {stats.checkedIn}
          </span>
        </div>

        <div className="rounded-lg border border-gold/70 bg-white p-gutter-lg flex flex-col gap-1 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="font-body text-body-md text-on-surface-muted">
              Remaining
            </span>
            <Clock className="w-5 h-5 text-warning" aria-hidden="true" />
          </div>
          <span className="font-headline text-headline-lg text-on-surface tabular-nums">
            {stats.remaining}
          </span>
        </div>
      </section>

      {/* Search & Filters */}
      <section aria-label="Filters" className="flex flex-col md:flex-row items-stretch md:items-center gap-gutter-md">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-on-surface-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by serial, name, email, phone, or song..."
            aria-label="Search attendees"
            className="w-full rounded-lg border border-outline-variant bg-white pl-10 pr-gutter-md py-2.5 font-body text-body-md text-on-surface focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={tier}
            onChange={(e) => {
              setTier(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by Tier"
            className="rounded-lg border border-outline-variant bg-white px-gutter-md py-2.5 font-body text-body-md text-on-surface focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
          >
            <option value="all">All Tiers</option>
            <option value="Standard">Standard</option>
            <option value="Premium">Premium</option>
            <option value="VIP">VIP</option>
          </select>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by Status"
            className="rounded-lg border border-outline-variant bg-white px-gutter-md py-2.5 font-body text-body-md text-on-surface focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
          >
            <option value="all">All Paid Statuses</option>
            <option value="used">Checked In</option>
            <option value="valid">Valid (Not Used)</option>
          </select>
        </div>
      </section>

      {notice && (
        <div role="status" className="rounded-lg border border-success/40 bg-success/10 text-success px-4 py-3 text-body-md">
          {notice}
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-lg border border-error/40 bg-error/10 text-error px-4 py-3 text-body-md">
          {error}
        </div>
      )}

      {/* Attendee Table */}
      <section aria-label="Attendee Registrations" className="rounded-lg border border-gold/70 bg-white overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-maroon text-cream border-b border-gold/50">
              <tr>
                {["Serial", "Name", "Age", "Gender", "Contact", "Email", "Tier", "Song", "Status", "Check-in", "Action"].map(
                  (col) => (
                    <th
                      key={col}
                      scope="col"
                      className="px-3 py-3 font-label text-[11px] tracking-[1.8px] uppercase whitespace-nowrap"
                    >
                      {col}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {loading && tickets.length === 0 ? (
                <tr>
                  <td colSpan={11} className="px-4 py-10 text-center text-on-surface-muted font-body text-body-md">
                    Loading registrations...
                  </td>
                </tr>
              ) : tickets.length === 0 ? (
                <tr>
                  <td colSpan={11} className="px-4 py-10 text-center text-on-surface-muted font-body text-body-md">
                    No matching registrations found.
                  </td>
                </tr>
              ) : (
                tickets.map((t) => (
                  <tr
                    key={t.id}
                    className="hover:bg-cream/60 transition-colors duration-state-change"
                  >
                    <td className="px-3 py-2.5 font-body text-body-md text-maroon tabular-nums whitespace-nowrap font-semibold">
                      {t.serial ?? "—"}
                    </td>
                    <td className="px-3 py-2.5 font-body text-body-md text-on-surface whitespace-nowrap">
                      {t.name}
                    </td>
                    <td className="px-3 py-2.5 font-body text-body-md text-on-surface tabular-nums">
                      {t.age}
                    </td>
                    <td className="px-3 py-2.5 font-body text-body-md text-on-surface-muted whitespace-nowrap">
                      {t.gender}
                    </td>
                    <td className="px-3 py-2.5 font-body text-body-md text-on-surface tabular-nums whitespace-nowrap">
                      {t.contact}
                    </td>
                    <td className="px-3 py-2.5 font-body text-body-md text-on-surface-muted whitespace-nowrap">
                      {t.email}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <span
                        className={`font-label text-[10px] tracking-[1.5px] uppercase rounded-full px-2.5 py-0.5 ${
                          t.tier === "VIP"
                            ? "bg-maroon text-cream"
                            : t.tier === "Premium"
                            ? "bg-gold/25 border border-gold text-on-secondary"
                            : "bg-cream border border-gold text-on-surface"
                        }`}
                      >
                        {t.tier}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 font-body text-body-md text-on-surface whitespace-nowrap max-w-[180px] truncate">
                      {t.song_request || "—"}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      {t.status === "used" ? (
                        <span className="font-label text-[10px] tracking-[1.5px] uppercase rounded-full bg-success text-white px-2.5 py-0.5">
                          Checked In
                        </span>
                      ) : t.status === "valid" ? (
                        <span className="font-label text-[10px] tracking-[1.5px] uppercase rounded-full bg-gold/20 border border-gold text-on-secondary px-2.5 py-0.5">
                          Valid
                        </span>
                      ) : (
                        <span className="font-label text-[10px] tracking-[1.5px] uppercase rounded-full bg-surface-container border border-outline-variant text-on-surface-muted px-2.5 py-0.5">
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 font-body text-body-md text-on-surface-muted tabular-nums whitespace-nowrap">
                      {formatTime(t.checked_in_at)}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      {t.status !== "pending" ? (
                        <button
                          type="button"
                          onClick={() => handleResendEmail(t.order_id)}
                          disabled={resendingOrderId === t.order_id}
                          className="inline-flex items-center gap-1 rounded-full border border-maroon/30 px-3 py-1 font-label text-[11px] text-maroon hover:bg-maroon hover:text-cream transition-colors disabled:opacity-60"
                        >
                          {resendingOrderId === t.order_id ? (
                            <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                          ) : (
                            <Mail className="w-3 h-3" aria-hidden="true" />
                          )}
                          Resend
                        </button>
                      ) : (
                        <span className="text-on-surface-muted text-xs">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between gap-4 border-t border-outline-variant px-4 py-3 bg-surface-container/40">
          <span className="font-body text-body-md text-on-surface-muted tabular-nums">
            {pagination.total} ticket{pagination.total === 1 ? "" : "s"} • Page {pagination.page} of {pagination.totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={pagination.page <= 1 || loading}
              className="inline-flex items-center gap-1 rounded-full border border-gold/70 bg-white px-3 py-1.5 font-label text-xs text-on-surface hover:bg-gold/15 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Prev
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
              disabled={pagination.page >= pagination.totalPages || loading}
              className="inline-flex items-center gap-1 rounded-full border border-gold/70 bg-white px-3 py-1.5 font-label text-xs text-on-surface hover:bg-gold/15 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
