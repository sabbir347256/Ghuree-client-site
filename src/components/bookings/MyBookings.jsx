"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useGet } from "@/hooks/useApi";
import { endpoints } from "@/lib/endpoints";
import Status from "@/components/shared/Status";

const TABS = [
  { key: "upcoming", label: "Upcoming" },
  { key: "past", label: "Past" },
  { key: "cancelled", label: "Cancelled" },
  { key: "all", label: "All" },
];

function extractBookings(payload) {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload.items)) return payload.items;
  if (Array.isArray(payload.data?.items)) return payload.data.items;
  if (Array.isArray(payload.data?.bookings)) return payload.data.bookings;
  if (Array.isArray(payload.bookings)) return payload.bookings;
  if (Array.isArray(payload.data)) return payload.data;
  return [];
}

function getStatusBadgeClass(status = "") {
  switch (status) {
    case "CONFIRMED":
    case "CHECKED_IN":
    case "COMPLETED":
      return "bg-emerald-100 text-emerald-800";
    case "PENDING_PAYMENT":
    case "REQUESTED":
      return "bg-amber-100 text-amber-800";
    case "CANCELLED":
    case "DECLINED":
    case "EXPIRED":
      return "bg-rose-100 text-rose-800";
    default:
      return "bg-brand-soft text-brand-dark";
  }
}

export default function MyBookings() {
  const [status, setStatus] = useState("upcoming");
  const [page, setPage] = useState(1);

  const bookingsUrl =
    endpoints.bookings || endpoints.myBookings || "/api/v1/bookings";

  const params = useMemo(() => ({ status, page, limit: 12 }), [status, page]);

  const { data, isLoading, error } = useGet(
    ["bookings", status, page],
    bookingsUrl,
    params,
  );

  const list = useMemo(() => extractBookings(data), [data]);
  const meta = data?.meta || data?.data?.meta || {};
  const totalPages = Number(meta?.totalPages || 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-slate-900">My Bookings</h1>
        <Link
          href="/bookings/payments"
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-brand hover:text-brand"
        >
          Payment History
        </Link>
      </div>

      <div className="flex flex-wrap gap-2 rounded-2xl bg-slate-100 p-1">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => {
              setStatus(tab.key);
              setPage(1);
            }}
            className={`cursor-pointer rounded-xl px-4 py-1.5 text-sm font-semibold transition ${
              status === tab.key
                ? "bg-white text-brand shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <Status
        loading={isLoading}
        error={error}
        empty={!list.length}
        emptyText="No bookings found."
      />

      {!isLoading && !error && list.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          {list.map((b) => {
            const id = b.id || b._id;
            const title =
              b.listingTitle ||
              b.listing?.title ||
              b.title ||
              "Property Booking";
            const cover = b.coverUrl || b.listing?.coverUrl || null;
            const totalAmount = Number(
              b.total ?? b.totalPrice ?? b.amount ?? 0,
            );
            const guestCount =
              b.guests ??
              (Number(b.adults || 0) + Number(b.children || 0) || 1);

            return (
              <Link
                key={id}
                href={`/bookings/${id}`}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-brand/50 hover:shadow-md"
              >
                {cover && (
                  <div className="h-40 w-full overflow-hidden bg-slate-100">
                    <img
                      src={cover}
                      alt={title}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  </div>
                )}

                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      {b.code && (
                        <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                          {b.code}
                        </p>
                      )}
                      <h3 className="truncate font-bold text-slate-900 group-hover:text-brand">
                        {title}
                      </h3>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeClass(
                        b.status,
                      )}`}
                    >
                      {(b.status || "CONFIRMED").replaceAll("_", " ")}
                    </span>
                  </div>

                  <p className="mt-2 text-sm text-slate-600">
                    {b.checkIn} → {b.checkOut} • {guestCount} guests
                  </p>

                  <div className="mt-3 flex items-center justify-between">
                    <p className="font-bold text-brand">
                      BDT {totalAmount.toLocaleString()}
                    </p>
                    {b.status === "PENDING_PAYMENT" && (
                      <span className="rounded-lg bg-brand px-3 py-1 text-xs font-semibold text-white">
                        Pay Now
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-xs text-slate-500">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
