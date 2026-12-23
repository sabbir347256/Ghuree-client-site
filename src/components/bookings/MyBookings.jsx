"use client";
import { useGet } from "@/hooks/useApi";
import { endpoints } from "@/lib/endpoints";
import Status from "@/components/shared/Status";

export default function MyBookings() {
  const { data, isLoading, error } = useGet("my-bookings", endpoints.myBookings);
  const bookings = data?.data?.bookings || data?.data || data?.bookings || [];
  const list = Array.isArray(bookings) ? bookings : [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">My Bookings</h1>
      <Status loading={isLoading} error={error} empty={!list.length} emptyText="No bookings found." />
      <div className="grid gap-4 sm:grid-cols-2">
        {list.map((b) => (
          <div key={b.id || b._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900">{b.listing?.title || "Property Booking"}</h3>
              <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-brand-dark">
                {b.status || "CONFIRMED"}
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-600">
              {b.checkIn} → {b.checkOut} • {b.guests} guests
            </p>
            <p className="mt-2 font-bold text-brand">
              BDT {Number(b.totalPrice ?? b.amount ?? 0).toLocaleString()}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}