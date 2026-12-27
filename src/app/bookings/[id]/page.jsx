"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useGet } from "@/hooks/useApi";
import { endpoints } from "@/lib/endpoints";
import api from "@/lib/axios";
import Status from "@/components/shared/Status";
import Button from "@/components/shared/Button";

function extractBooking(payload) {
  return payload?.data?.booking || payload?.data || payload || null;
}

export default function BookingDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [useWallet, setUseWallet] = useState(false);
  const [paying, setPaying] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [feedback, setFeedback] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const bookingUrl =
    typeof endpoints.bookingById === "function"
      ? endpoints.bookingById(id)
      : `/api/v1/bookings/${id}`;

  const { data, isLoading, error, refetch } = useGet(
    ["booking", id],
    id ? bookingUrl : "",
  );

  const { data: walletData } = useGet(
    "wallet-summary",
    endpoints.wallet || "/api/v1/wallet",
    { page: 1, limit: 1 },
  );

  const booking = extractBooking(data);
  const walletBalance = Number(
    walletData?.data?.balance ?? walletData?.balance ?? 0,
  );

  const handlePay = async () => {
    if (!id) return;
    setPaying(true);
    setErrorMsg("");
    setFeedback("");

    try {
      const payUrl =
        typeof endpoints.bookingPay === "function"
          ? endpoints.bookingPay(id)
          : `/api/v1/bookings/${id}/pay`;

      const { data: res } = await api.post(payUrl, { useWallet });
      const payload = res?.data || res;

      if (payload?.paid) {
        setFeedback("Paid via wallet! Booking is now confirmed.");
        await Promise.all([
          refetch(),
          queryClient.invalidateQueries({ queryKey: ["bookings"] }),
          queryClient.invalidateQueries({ queryKey: ["wallet-summary"] }),
        ]);
        return;
      }

      if (payload?.paymentUrl) {
        window.location.href = payload.paymentUrl;
        return;
      }

      setErrorMsg("Could not initiate payment gateway.");
    } catch (err) {
      const msg =
        err?.response?.data?.message || err?.message || "Payment failed.";
      setErrorMsg(Array.isArray(msg) ? msg.join(", ") : msg);
    } finally {
      setPaying(false);
    }
  };

  const handleCancel = async (e) => {
    e.preventDefault();
    if (!id || cancelReason.trim().length < 2) return;
    setCancelling(true);
    setErrorMsg("");
    setFeedback("");

    try {
      const cancelUrl =
        typeof endpoints.bookingCancel === "function"
          ? endpoints.bookingCancel(id)
          : `/api/v1/bookings/${id}/cancel`;

      await api.post(cancelUrl, { reason: cancelReason.trim() });
      setCancelReason("");
      setFeedback("Booking cancelled.");
      await Promise.all([
        refetch(),
        queryClient.invalidateQueries({ queryKey: ["bookings"] }),
      ]);
    } catch (err) {
      const msg =
        err?.response?.data?.message || err?.message || "Cancel failed.";
      setErrorMsg(Array.isArray(msg) ? msg.join(", ") : msg);
    } finally {
      setCancelling(false);
    }
  };

  if (isLoading) return <Status loading={true} />;
  if (error) return <Status loading={false} error={error} />;
  if (!booking?.id) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center">
        <p className="font-semibold text-slate-700">Booking not found.</p>
        <Button className="mt-4" onClick={() => router.push("/bookings")}>
          Back to My Bookings
        </Button>
      </div>
    );
  }

  const totalAmount = Number(booking.total ?? booking.totalPrice ?? 0);
  const canPay = booking.status === "PENDING_PAYMENT";
  const canCancel = ["PENDING_PAYMENT", "REQUESTED", "CONFIRMED"].includes(
    booking.status,
  );

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/bookings"
            className="text-xs font-semibold text-brand hover:underline"
          >
            ← Back to My Bookings
          </Link>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
            {booking.listingTitle ||
              booking.listing?.title ||
              "Booking Details"}
          </h1>
          {booking.code && (
            <p className="text-xs font-bold uppercase text-slate-400">
              Code: {booking.code}
            </p>
          )}
        </div>
        <span className="rounded-full bg-brand-soft px-3.5 py-1 text-xs font-bold text-brand-dark">
          {String(booking.status || "").replaceAll("_", " ")}
        </span>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="grid gap-4 sm:grid-cols-3 text-sm">
          <div>
            <p className="text-xs text-slate-500">Check-in</p>
            <p className="font-bold text-slate-900">{booking.checkIn}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Check-out</p>
            <p className="font-bold text-slate-900">{booking.checkOut}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Guests / Rooms</p>
            <p className="font-bold text-slate-900">
              {booking.guests ?? 1} guests • {booking.rooms ?? 1} room(s)
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-4">
          <span className="text-sm font-semibold text-slate-600">
            Total Amount
          </span>
          <span className="text-xl font-extrabold text-brand">
            BDT {totalAmount.toLocaleString()}
          </span>
        </div>

        {feedback && (
          <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-800">
            {feedback}
          </p>
        )}

        {errorMsg && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700">
            {errorMsg}
          </p>
        )}

        {canPay && (
          <div className="space-y-3 rounded-2xl border border-orange-200 bg-brand-soft/40 p-4">
            <h2 className="text-sm font-bold text-slate-900">
              Complete Payment
            </h2>
            {walletBalance > 0 && (
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={useWallet}
                  onChange={(e) => setUseWallet(e.target.checked)}
                  className="h-4 w-4 accent-brand"
                />
                <span>
                  Use Wallet Balance (BDT {walletBalance.toLocaleString()})
                </span>
              </label>
            )}
            <Button
              type="button"
              className="w-full"
              disabled={paying}
              onClick={handlePay}
            >
              {paying
                ? "Redirecting to SSLCommerz..."
                : useWallet
                  ? "Pay (Wallet + SSLCommerz)"
                  : "Pay with SSLCommerz"}
            </Button>
          </div>
        )}

        {canCancel && (
          <form
            onSubmit={handleCancel}
            className="space-y-3 border-t border-slate-100 pt-4"
          >
            <h3 className="text-sm font-bold text-slate-900">Cancel Booking</h3>
            <input
              type="text"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Reason for cancellation (min 2 chars)"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
            />
            <Button
              type="submit"
              outline
              disabled={cancelling || cancelReason.trim().length < 2}
            >
              {cancelling ? "Cancelling..." : "Cancel Booking"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
