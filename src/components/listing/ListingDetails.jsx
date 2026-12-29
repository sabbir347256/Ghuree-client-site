"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useQueryClient } from "@tanstack/react-query";
import { useGet, usePost } from "@/hooks/useApi";
import { endpoints } from "@/lib/endpoints";
import api from "@/lib/axios";
import { toItem } from "@/lib/normalize";
import Status from "@/components/shared/Status";
import Button from "@/components/shared/Button";

function toLocalDateStr(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function expandDateRange(startStr, endStr, set) {
  if (!startStr || !endStr) return;
  const start = new Date(`${String(startStr).slice(0, 10)}T00:00:00`);
  const end = new Date(`${String(endStr).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return;
  const cur = new Date(start);
  while (cur < end) {
    set.add(toLocalDateStr(cur));
    cur.setDate(cur.getDate() + 1);
  }
}

function collectBlockedDates(node, set, visited = new Set()) {
  if (!node || typeof node !== "object") return;
  if (visited.has(node)) return;
  visited.add(node);

  if (Array.isArray(node)) {
    node.forEach((entry) => {
      if (typeof entry === "string" && /^\d{4}-\d{2}-\d{2}/.test(entry)) {
        set.add(entry.slice(0, 10));
      } else if (entry && typeof entry === "object") {
        const status = String(
          entry.status || entry.availability || entry.state || "",
        ).toUpperCase();
        const isBlocked =
          entry.available === false ||
          entry.isAvailable === false ||
          entry.isBooked === true ||
          entry.isBlocked === true ||
          entry.booked === true ||
          entry.blocked === true ||
          [
            "BOOKED",
            "BLOCKED",
            "UNAVAILABLE",
            "RESERVED",
            "OCCUPIED",
            "CONFIRMED",
            "CHECKED_IN",
            "PENDING_PAYMENT",
          ].includes(status);

        if (
          entry.date &&
          (isBlocked || (!entry.status && entry.available === undefined))
        ) {
          set.add(String(entry.date).slice(0, 10));
        }

        const start = entry.checkIn || entry.startDate || entry.from;
        const end = entry.checkOut || entry.endDate || entry.to;
        if (
          start &&
          end &&
          !["CANCELLED", "DECLINED", "EXPIRED"].includes(status)
        ) {
          expandDateRange(start, end, set);
        }

        collectBlockedDates(entry, set, visited);
      }
    });
    return;
  }

  Object.entries(node).forEach(([key, value]) => {
    const k = key.toLowerCase();
    if (
      Array.isArray(value) &&
      (k.includes("block") ||
        k.includes("book") ||
        k.includes("unavail") ||
        k.includes("reserv") ||
        k.includes("occup") ||
        k.includes("day") ||
        k.includes("date") ||
        k.includes("calendar") ||
        k.includes("range"))
    ) {
      collectBlockedDates(value, set, visited);
    } else if (value && typeof value === "object") {
      collectBlockedDates(value, set, visited);
    }
  });
}

function buildMonthGrid(
  year,
  month,
  blockedSet,
  checkIn,
  checkOut,
  onSelectDate,
) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayStr = toLocalDateStr();
  const cells = [];

  for (let i = 0; i < firstDay; i += 1) {
    cells.push({ key: `empty-${year}-${month}-${i}`, empty: true });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const mm = String(month + 1).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    const dateStr = `${year}-${mm}-${dd}`;
    const isPast = dateStr < todayStr;
    const isBlocked = blockedSet.has(dateStr);
    const isSelected = dateStr === checkIn || dateStr === checkOut;
    const inRange =
      checkIn && checkOut && dateStr > checkIn && dateStr < checkOut;

    cells.push({
      key: dateStr,
      day,
      dateStr,
      isPast,
      isBlocked,
      isSelected,
      inRange,
      onClick: () => onSelectDate(dateStr),
    });
  }

  return cells;
}

export default function ListingDetails({ id }) {
  const router = useRouter();
  const [acceptedPolicies, setAcceptedPolicies] = useState(false);
  const [policyError, setPolicyError] = useState("");
  const queryClient = useQueryClient();
  const [activeImg, setActiveImg] = useState(0);
  const [activeTab, setActiveTab] = useState("overview");
  const [reviewsPage, setReviewsPage] = useState(1);
  const [showReport, setShowReport] = useState(false);
  const [calendarOffset, setCalendarOffset] = useState(0);
  const [mapMode, setMapMode] = useState("map");

  const [bookingError, setBookingError] = useState("");
  const [createdBooking, setCreatedBooking] = useState(null);
  const [useWallet, setUseWallet] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [paymentInfo, setPaymentInfo] = useState("");

  const { register, handleSubmit, watch, reset, setValue } = useForm({
    defaultValues: {
      checkIn: "",
      checkOut: "",
      adults: 1,
      children: 0,
      infants: 0,
      rooms: 1,
      couponCode: "",
      specialRequests: "",
      message: "",
    },
  });

  const checkIn = watch("checkIn");
  const checkOut = watch("checkOut");
  const adults = watch("adults");
  const children = watch("children");
  const infants = watch("infants");
  const rooms = watch("rooms");
  const couponCode = watch("couponCode");

  const { data, isLoading, error } = useGet(
    ["listing", id],
    endpoints.listingById(id),
  );
  const item = toItem(data);

  const { data: reviewsData, isLoading: reviewsLoading } = useGet(
    ["reviews", id, reviewsPage],
    endpoints.listingReviews(id),
    { page: reviewsPage, limit: 10 },
  );

  const { data: calendarData, isLoading: calendarLoading } = useGet(
    ["calendar", id],
    endpoints.listingCalendar(id),
    { from: toLocalDateStr(), months: 6 },
  );

  const quoteParams = useMemo(
    () =>
      checkIn && checkOut
        ? {
            checkIn,
            checkOut,
            adults: Number(adults) || 1,
            children: Number(children) || 0,
            infants: Number(infants) || 0,
            rooms: Number(rooms) || 1,
            couponCode: couponCode?.trim() || undefined,
          }
        : undefined,
    [checkIn, checkOut, adults, children, infants, rooms, couponCode],
  );

  const { data: quoteData } = useGet(
    [
      "quote",
      id,
      checkIn,
      checkOut,
      adults,
      children,
      infants,
      rooms,
      couponCode,
    ],
    checkIn && checkOut ? endpoints.listingQuote(id) : null,
    quoteParams,
  );

  const { data: walletData } = useGet(
    "wallet-summary",
    endpoints.wallet || "/api/v1/wallet",
    { page: 1, limit: 1 },
  );

  const bookingMutation = usePost(endpoints.bookings || "/api/v1/bookings", [
    "bookings",
    "my-bookings",
    ["calendar", id],
  ]);
  const reportMutation = usePost(endpoints.listingReport(id));

  const quote = quoteData?.data || quoteData || {};
  const quoteUnavailable =
    Boolean(checkIn && checkOut && checkOut > checkIn) &&
    (quote?.available === false ||
      (Array.isArray(quote?.problems) && quote.problems.length > 0));

  const blockedSet = useMemo(() => {
    const set = new Set();
    collectBlockedDates(calendarData, set);

    if (quoteUnavailable && checkIn && checkOut) {
      expandDateRange(checkIn, checkOut, set);
    }
    return set;
  }, [calendarData, quoteUnavailable, checkIn, checkOut]);

  const hasRangeConflict = useMemo(() => {
    if (!checkIn || !checkOut || checkOut <= checkIn) return false;
    const cur = new Date(`${checkIn}T00:00:00`);
    const end = new Date(`${checkOut}T00:00:00`);
    while (cur < end) {
      if (blockedSet.has(toLocalDateStr(cur))) return true;
      cur.setDate(cur.getDate() + 1);
    }
    return false;
  }, [checkIn, checkOut, blockedSet]);

  const handleSelectDate = (dateStr) => {
    setBookingError("");
    if (blockedSet.has(dateStr)) return;
    if (!checkIn || (checkIn && checkOut)) {
      setValue("checkIn", dateStr, { shouldValidate: true });
      setValue("checkOut", "", { shouldValidate: true });
      return;
    }
    if (dateStr <= checkIn) {
      setValue("checkIn", dateStr, { shouldValidate: true });
      setValue("checkOut", "", { shouldValidate: true });
      return;
    }
    const cur = new Date(`${checkIn}T00:00:00`);
    const end = new Date(`${dateStr}T00:00:00`);
    while (cur < end) {
      if (blockedSet.has(toLocalDateStr(cur))) {
        setValue("checkIn", dateStr, { shouldValidate: true });
        setValue("checkOut", "", { shouldValidate: true });
        setBookingError("Selected range includes already booked dates.");
        return;
      }
      cur.setDate(cur.getDate() + 1);
    }
    setValue("checkOut", dateStr, { shouldValidate: true });
  };

  if (isLoading) {
    return <Status loading={true} />;
  }

  if (error) {
    return <Status loading={false} error={error} />;
  }

  if (!item || !item.id) {
    return <Status loading={false} error={{ message: "Listing not found" }} />;
  }

  const photos = item.photos?.length
    ? item.photos
    : item.coverUrl
      ? [item.coverUrl]
      : [];
  const mainPhoto = photos[activeImg] || photos[0];

  const reviews =
    reviewsData?.data?.reviews ||
    reviewsData?.data ||
    reviewsData?.reviews ||
    [];
  const reviewsMeta = reviewsData?.data?.meta || reviewsData?.meta || {};
  const totalReviews = reviewsMeta.total || reviews.length;

  const baseDate = new Date();
  const activeMonthDate = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth() + calendarOffset,
    1,
  );
  const monthLabel = activeMonthDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
  const monthCells = buildMonthGrid(
    activeMonthDate.getFullYear(),
    activeMonthDate.getMonth(),
    blockedSet,
    checkIn,
    checkOut,
    handleSelectDate,
  );

  const hasCoords =
    item.latitude !== undefined &&
    item.longitude !== undefined &&
    item.latitude !== null &&
    item.longitude !== null &&
    !Number.isNaN(Number(item.latitude)) &&
    !Number.isNaN(Number(item.longitude));

  const lat = Number(item.latitude);
  const lng = Number(item.longitude);
  const delta = 0.015;
  const mapEmbedUrl = hasCoords
    ? mapMode === "satellite"
      ? `https://maps.google.com/maps?q=${lat},${lng}&t=k&z=15&ie=UTF8&iwloc=&output=embed`
      : `https://www.openstreetmap.org/export/embed.html?bbox=${lng - delta}%2C${lat - delta}%2C${lng + delta}%2C${lat + delta}&layer=mapnik&marker=${lat}%2C${lng}`
    : "";

  const googleMapsUrl = hasCoords
    ? `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        [item.title, item.areaName, item.city].filter(Boolean).join(", "),
      )}`;

  const isRequestMode = item.bookingMode === "REQUEST";
  const breakdown = quote?.breakdown || {};
  const walletBalance = Number(
    walletData?.data?.balance ?? walletData?.balance ?? 0,
  );

  const applyQuickDates = (nights) => {
    setBookingError("");
    const start = new Date();
    start.setDate(start.getDate() + 1);
    const end = new Date(start);
    end.setDate(start.getDate() + nights);
    setValue("checkIn", toLocalDateStr(start), { shouldValidate: true });
    setValue("checkOut", toLocalDateStr(end), { shouldValidate: true });
  };

  const onBook = (values) => {
    setBookingError("");
    setPaymentError("");
    setPaymentInfo("");
    setCreatedBooking(null);

    if (
      !values.checkIn ||
      !values.checkOut ||
      values.checkOut <= values.checkIn
    ) {
      setBookingError("Please select a valid check-in and check-out date.");
      return;
    }

    if (hasRangeConflict || quoteUnavailable) {
      setBookingError(
        quote?.problems?.[0] || "Those dates are no longer available.",
      );
      return;
    }

    const payload = {
      listingId: item.id,
      checkIn: values.checkIn,
      checkOut: values.checkOut,
      adults: Math.max(1, Number(values.adults) || 1),
      children: Math.max(0, Number(values.children) || 0),
      infants: Math.max(0, Number(values.infants) || 0),
      rooms: Math.max(1, Number(values.rooms) || 1),
      ...(values.couponCode?.trim()
        ? { couponCode: values.couponCode.trim() }
        : {}),
      ...(values.specialRequests?.trim()
        ? { specialRequests: values.specialRequests.trim() }
        : {}),
      ...(isRequestMode && values.message?.trim()
        ? { message: values.message.trim() }
        : {}),
    };

    bookingMutation.mutate(payload, {
      onSuccess: async (res) => {
        const created = res?.data || res;
        const bookingObj = created?.booking || created;
        setCreatedBooking({
          ...bookingObj,
          message:
            res?.message ||
            (bookingObj?.status === "REQUESTED"
              ? "Request sent to the host."
              : "Booking created. Complete payment below."),
        });
        reset();
        await queryClient.invalidateQueries({ queryKey: ["calendar", id] });
      },
      onError: async (err) => {
        const msg =
          err?.response?.data?.message ||
          err?.message ||
          "Could not complete booking.";
        setBookingError(Array.isArray(msg) ? msg.join(", ") : msg);
        await queryClient.invalidateQueries({ queryKey: ["calendar", id] });
      },
    });
  };

  const handlePayNow = async () => {
    if (!createdBooking?.id) return;
    setPaymentLoading(true);
    setPaymentError("");
    setPaymentInfo("");

    try {
      const payUrl =
        typeof endpoints.bookingPay === "function"
          ? endpoints.bookingPay(createdBooking.id)
          : `/api/v1/bookings/${createdBooking.id}/pay`;

      const { data: res } = await api.post(payUrl, { useWallet });
      const payload = res?.data || res;

      if (payload?.paid) {
        setPaymentInfo("Payment completed using wallet. Booking confirmed!");
        setCreatedBooking((prev) => ({ ...prev, status: "CONFIRMED" }));
        await queryClient.invalidateQueries({ queryKey: ["calendar", id] });
        router.push(`/bookings/${createdBooking.id}`);
        return;
      }

      if (payload?.paymentUrl) {
        window.location.href = payload.paymentUrl;
        return;
      }

      setPaymentError(
        "Payment session could not be opened. Try from My Bookings.",
      );
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to start payment.";
      setPaymentError(Array.isArray(msg) ? msg.join(", ") : msg);
    } finally {
      setPaymentLoading(false);
    }
  };

  const onReport = (values) => {
    reportMutation.mutate(values, {
      onSuccess: () => {
        setShowReport(false);
        alert("Report submitted");
      },
    });
  };

  const formatPrice = (amount) => `BDT ${Number(amount || 0).toLocaleString()}`;

  const quickFeatures = [
    { show: item.hasAc, label: "Air Conditioning" },
    { show: item.attachedBath, label: "Attached Bath" },
    { show: item.hasWifi, label: "WiFi" },
    { show: item.hasKitchen, label: "Kitchen" },
    { show: item.hasParking, label: "Parking" },
    { show: item.hasHotWater, label: "Hot Water" },
    { show: item.hasTv, label: "TV" },
    { show: item.hasLift, label: "Lift" },
    { show: item.hasMicrowave, label: "Microwave" },
    { show: item.hasIron, label: "Iron" },
    { show: item.hasCctv, label: "CCTV" },
    { show: item.hasSecurity, label: "24/7 Security" },
    { show: item.hasFan, label: "Fan" },
    { show: item.hasCleaningSupplies, label: "Cleaning Supplies" },
  ].filter((f) => f.show);

  const bookingTotal = Number(
    createdBooking?.total ?? quote?.total ?? item.price ?? 0,
  );

  const renderCalendarCard = () => (
    <div className="rounded-3xl border border-emerald-200/80 bg-white p-6 shadow-xs">
      {calendarLoading ? (
        <Status loading={true} />
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Availability Calendar
              </h3>
              <p className="text-xs text-slate-500">
                Green dates are available, booked dates are locked
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={calendarOffset === 0}
                onClick={() =>
                  setCalendarOffset((prev) => Math.max(0, prev - 1))
                }
                className="cursor-pointer rounded-xl border border-orange-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-brand hover:text-brand disabled:opacity-40"
              >
                Prev
              </button>
              <span className="min-w-36 text-center text-sm font-bold text-slate-900">
                {monthLabel}
              </span>
              <button
                type="button"
                disabled={calendarOffset === 5}
                onClick={() =>
                  setCalendarOffset((prev) => Math.min(5, prev + 1))
                }
                className="cursor-pointer rounded-xl border border-orange-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-brand hover:text-brand disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-bold text-slate-500">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {monthCells.map((cell) => {
              if (cell.empty) {
                return <div key={cell.key} className="h-16" />;
              }
              const disabled = cell.isPast || cell.isBlocked;
              return (
                <button
                  key={cell.key}
                  type="button"
                  disabled={disabled}
                  onClick={cell.onClick}
                  className={`flex h-16 flex-col items-center justify-center rounded-xl px-1 text-center transition-all ${
                    cell.isBlocked
                      ? "cursor-not-allowed border border-rose-300 bg-rose-50 text-rose-700"
                      : cell.isSelected
                        ? "bg-brand text-white shadow-xs"
                        : cell.inRange
                          ? "border border-emerald-400 bg-emerald-100 text-emerald-950"
                          : cell.isPast
                            ? "cursor-not-allowed bg-slate-50 text-slate-300"
                            : "cursor-pointer border border-emerald-300 bg-emerald-50 text-emerald-900 hover:border-emerald-500 hover:bg-emerald-100"
                  }`}
                >
                  <span className="text-sm font-bold">{cell.day}</span>
                  {cell.isBlocked ? (
                    <span className="mt-0.5 rounded bg-rose-100 px-1 text-[9px] font-bold leading-tight text-rose-700">
                      Already Book
                    </span>
                  ) : !cell.isPast ? (
                    <span
                      className={`mt-0.5 text-[9px] font-semibold leading-tight ${
                        cell.isSelected ? "text-white/90" : "text-emerald-700"
                      }`}
                    >
                      Available
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-orange-100 pt-3 text-xs font-medium text-slate-600">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 rounded border border-emerald-400 bg-emerald-100" />
                Available
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 rounded bg-brand" />
                Selected
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 rounded border border-rose-300 bg-rose-50" />
                Already Book
              </span>
            </div>
            {(checkIn || checkOut) && (
              <button
                type="button"
                onClick={() => {
                  setValue("checkIn", "");
                  setValue("checkOut", "");
                  setBookingError("");
                }}
                className="cursor-pointer font-semibold text-brand hover:underline"
              >
                Clear dates
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-8 pb-8">
      <div className="rounded-3xl border border-orange-100 bg-gradient-to-r from-brand-soft/70 via-white to-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
          <span className="rounded-full border border-orange-200/80 bg-white px-3 py-1 text-brand">
            {item.propertyTypeName || item.categoryName || item.category}
          </span>
          {item.propertyTypeBn && (
            <span className="rounded-full bg-orange-50 px-2.5 py-1 text-slate-600">
              {item.propertyTypeBn}
            </span>
          )}
          <span
            className={`rounded-full px-3 py-1 font-semibold ${
              isRequestMode
                ? "bg-amber-100 text-amber-800"
                : "bg-brand text-white"
            }`}
          >
            {isRequestMode ? "Request to Book" : "Instant Book"}
          </span>
        </div>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          {item.title}
        </h1>
        <p className="mt-1.5 text-sm font-medium text-slate-600">
          {[item.areaName, item.areaNameBn, item.city]
            .filter(Boolean)
            .join(" • ")}
        </p>
      </div>

      {mainPhoto && (
        <div className="space-y-3">
          <div className="overflow-hidden rounded-3xl border border-orange-100 bg-orange-50/40 shadow-sm">
            <img
              src={mainPhoto}
              alt={item.title}
              className="h-[340px] w-full object-cover sm:h-[460px]"
            />
          </div>
          {photos.length > 1 && (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
              {photos.map((url, idx) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => setActiveImg(idx)}
                  className={`cursor-pointer overflow-hidden rounded-2xl border-2 transition-all ${
                    activeImg === idx
                      ? "border-brand ring-2 ring-brand/20"
                      : "border-orange-100 opacity-80 hover:opacity-100"
                  }`}
                >
                  <img src={url} alt="" className="h-20 w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[1fr_390px]">
        <div className="space-y-6">
          <div className="rounded-2xl border border-orange-100 bg-brand-soft/50 p-1.5">
            <nav className="flex flex-wrap gap-1" aria-label="Tabs">
              {["overview", "amenities", "reviews", "calendar"].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`cursor-pointer rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
                    activeTab === tab
                      ? "bg-white text-brand shadow-xs ring-1 ring-brand/15"
                      : "text-slate-600 hover:bg-white/70 hover:text-brand"
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  {tab === "reviews" && totalReviews > 0 && (
                    <span className="ml-2 rounded-full bg-brand-soft px-2 py-0.5 text-xs font-bold text-brand">
                      {totalReviews}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>

          {activeTab === "overview" && (
            <div className="space-y-6">
              {renderCalendarCard()}

              {item.description && (
                <div className="rounded-3xl border border-orange-100 bg-white p-5 shadow-xs">
                  <h2 className="text-base font-bold text-slate-900">
                    About this stay
                  </h2>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 rounded-3xl border border-orange-100 bg-white p-5 shadow-xs sm:grid-cols-4">
                <div className="rounded-2xl bg-brand-soft/50 p-3.5">
                  <p className="text-xs font-medium text-slate-500">Guests</p>
                  <p className="mt-1 text-xl font-extrabold text-slate-900">
                    {item.maxGuests}
                  </p>
                </div>
                <div className="rounded-2xl bg-brand-soft/50 p-3.5">
                  <p className="text-xs font-medium text-slate-500">Bedrooms</p>
                  <p className="mt-1 text-xl font-extrabold text-slate-900">
                    {item.bedrooms}
                  </p>
                </div>
                <div className="rounded-2xl bg-brand-soft/50 p-3.5">
                  <p className="text-xs font-medium text-slate-500">Beds</p>
                  <p className="mt-1 text-xl font-extrabold text-slate-900">
                    {item.beds}
                  </p>
                </div>
                <div className="rounded-2xl bg-brand-soft/50 p-3.5">
                  <p className="text-xs font-medium text-slate-500">
                    Bathrooms
                  </p>
                  <p className="mt-1 text-xl font-extrabold text-slate-900">
                    {item.bathrooms}
                  </p>
                </div>
              </div>

              {quickFeatures.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {quickFeatures.map((feature) => (
                    <span
                      key={feature.label}
                      className="rounded-full border border-orange-100 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs"
                    >
                      {feature.label}
                    </span>
                  ))}
                  {item.placeType && (
                    <span className="rounded-full bg-brand-soft px-3.5 py-1.5 text-xs font-semibold text-brand">
                      {item.placeType.replaceAll("_", " ")}
                    </span>
                  )}
                </div>
              )}

              <div className="overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-orange-100 bg-brand-soft/40 px-5 py-4">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      Location &amp; Map
                    </h2>
                    <p className="text-xs text-slate-500">
                      {hasCoords
                        ? `Coordinates: ${lat.toFixed(5)}, ${lng.toFixed(5)}`
                        : [item.areaName, item.city]
                            .filter(Boolean)
                            .join(", ") || "Location preview"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {hasCoords && (
                      <div className="flex rounded-xl border border-orange-200 bg-white p-0.5 text-xs font-semibold">
                        <button
                          type="button"
                          onClick={() => setMapMode("map")}
                          className={`cursor-pointer rounded-lg px-3 py-1 transition ${
                            mapMode === "map"
                              ? "bg-brand text-white"
                              : "text-slate-600 hover:text-brand"
                          }`}
                        >
                          Map
                        </button>
                        <button
                          type="button"
                          onClick={() => setMapMode("satellite")}
                          className={`cursor-pointer rounded-lg px-3 py-1 transition ${
                            mapMode === "satellite"
                              ? "bg-brand text-white"
                              : "text-slate-600 hover:text-brand"
                          }`}
                        >
                          Satellite
                        </button>
                      </div>
                    )}
                    <a
                      href={googleMapsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-xl bg-brand px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-dark"
                    >
                      Open in Google Maps
                    </a>
                  </div>
                </div>

                {hasCoords ? (
                  <iframe
                    title="Property Location Map"
                    src={mapEmbedUrl}
                    className="h-80 w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                ) : (
                  <div className="flex h-56 flex-col items-center justify-center gap-3 bg-orange-50/40 p-6 text-center">
                    <p className="text-sm font-semibold text-slate-700">
                      Exact map coordinates are not available for this stay.
                    </p>
                    <a
                      href={googleMapsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full border border-brand/30 bg-white px-4 py-2 text-xs font-semibold text-brand hover:bg-brand-soft"
                    >
                      Search Area on Google Maps
                    </a>
                  </div>
                )}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowReport((prev) => !prev)}
                  className="cursor-pointer text-xs font-semibold text-slate-500 underline hover:text-red-600"
                >
                  {showReport ? "Cancel report" : "Report this listing"}
                </button>
              </div>

              {showReport && (
                <form
                  onSubmit={handleSubmit(onReport)}
                  className="space-y-3 rounded-3xl border border-red-100 bg-red-50/40 p-5"
                >
                  <h3 className="text-sm font-bold text-slate-900">
                    Report listing
                  </h3>
                  <textarea
                    name="reason"
                    rows={3}
                    placeholder="Tell us why you're reporting this listing..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand"
                    required
                  />
                  <Button
                    type="submit"
                    size="sm"
                    disabled={reportMutation.isPending}
                  >
                    {reportMutation.isPending
                      ? "Submitting..."
                      : "Submit Report"}
                  </Button>
                </form>
              )}
            </div>
          )}

          {activeTab === "amenities" && (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {item.amenities?.map((amenity) => (
                <div
                  key={amenity}
                  className="flex items-center gap-2 rounded-2xl border border-orange-100 bg-white p-3.5 text-slate-800 shadow-2xs"
                >
                  <span className="font-semibold">
                    {amenity.charAt(0).toUpperCase() +
                      amenity.slice(1).replace(/-/g, " ")}
                  </span>
                  <span className="ml-auto flex h-6 w-6 items-center justify-center rounded-full bg-brand-soft text-xs font-bold text-brand">
                    ✓
                  </span>
                </div>
              ))}
            </div>
          )}

          {activeTab === "reviews" && (
            <div className="space-y-4">
              {reviewsLoading ? (
                <Status loading={true} />
              ) : reviews.length === 0 ? (
                <div className="rounded-3xl border border-orange-100 bg-brand-soft/30 py-10 text-center text-slate-500">
                  <p className="font-semibold text-slate-700">No reviews yet</p>
                  <p className="mt-1 text-sm">Be the first to review!</p>
                </div>
              ) : (
                <>
                  {reviews.map((review) => (
                    <div
                      key={review.id}
                      className="rounded-3xl border border-orange-100 bg-white p-5 shadow-2xs"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          {review.guest?.avatarUrl ? (
                            <img
                              src={review.guest.avatarUrl}
                              alt={review.guest.name}
                              className="h-10 w-10 rounded-full object-cover ring-2 ring-orange-100"
                            />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-soft text-sm font-bold text-brand">
                              {review.guest?.name?.charAt(0).toUpperCase() ||
                                "U"}
                            </div>
                          )}
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-bold text-slate-900">
                                {review.guest?.name}
                              </h4>
                              <span className="rounded-full bg-brand-soft px-2 py-0.5 text-xs font-bold text-brand">
                                {Number(review.rating || 0).toFixed(1)}★
                              </span>
                            </div>
                            <p className="text-xs text-slate-500">
                              {review.createdAt
                                ? new Date(
                                    review.createdAt,
                                  ).toLocaleDateString()
                                : ""}
                            </p>
                          </div>
                        </div>
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-slate-700">
                        {review.comment}
                      </p>
                      {review.hostReply && (
                        <div className="mt-3 rounded-2xl border border-orange-100 bg-brand-soft/60 p-3.5">
                          <p className="text-xs font-bold text-brand">
                            Host reply:
                          </p>
                          <p className="mt-1 text-sm text-slate-700">
                            {review.hostReply}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                  <div className="flex items-center justify-center gap-3 pt-2">
                    <Button
                      outline
                      disabled={reviewsPage === 1 || reviewsLoading}
                      onClick={() => setReviewsPage((p) => p - 1)}
                    >
                      Previous
                    </Button>
                    <span className="text-sm font-medium text-slate-600">
                      Page {reviewsPage} of {Math.ceil(totalReviews / 10) || 1}
                    </span>
                    <Button
                      outline
                      disabled={
                        reviewsPage * 10 >= totalReviews || reviewsLoading
                      }
                      onClick={() => setReviewsPage((p) => p + 1)}
                    >
                      Next
                    </Button>
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === "calendar" && renderCalendarCard()}
        </div>

        <aside className="sticky top-24 h-fit rounded-3xl border border-orange-200/80 bg-white p-6 shadow-lg shadow-brand/5">
          <div className="flex items-baseline justify-between border-b border-orange-100 pb-4">
            <div>
              <span className="text-2xl font-extrabold text-brand">
                {quote?.total
                  ? formatPrice(quote.total)
                  : formatPrice(item.price)}
              </span>
              <span className="ml-1 text-sm font-medium text-slate-500">
                {quote?.total ? "total" : "/ night"}
              </span>
            </div>
            {item.rating > 0 && (
              <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-slate-800">
                <span className="text-brand">★</span>{" "}
                {Number(item.rating).toFixed(2)} ({item.reviewCount})
              </span>
            )}
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {[
              { label: "1 Night", nights: 1 },
              { label: "2 Nights", nights: 2 },
              { label: "3 Nights", nights: 3 },
              { label: "1 Week", nights: 7 },
            ].map((preset) => (
              <button
                key={preset.nights}
                type="button"
                onClick={() => applyQuickDates(preset.nights)}
                className="cursor-pointer rounded-full border border-orange-200 bg-brand-soft/60 px-2.5 py-1 text-[11px] font-semibold text-brand transition hover:bg-brand hover:text-white"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit(onBook)} className="mt-4 space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Check-in
                </label>
                <input
                  type="date"
                  {...register("checkIn", { required: true })}
                  min={toLocalDateStr()}
                  className="w-full rounded-xl border border-orange-200/80 bg-white px-3 py-2 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Check-out
                </label>
                <input
                  type="date"
                  {...register("checkOut", { required: true })}
                  min={checkIn || toLocalDateStr()}
                  className="w-full rounded-xl border border-orange-200/80 bg-white px-3 py-2 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Adults
                </label>
                <input
                  type="number"
                  min={1}
                  max={item.maxGuests || 20}
                  {...register("adults", { valueAsNumber: true })}
                  className="w-full rounded-xl border border-orange-200/80 bg-white px-3 py-2 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Rooms
                </label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  {...register("rooms", { valueAsNumber: true })}
                  className="w-full rounded-xl border border-orange-200/80 bg-white px-3 py-2 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Children
                </label>
                <input
                  type="number"
                  min={0}
                  {...register("children", { valueAsNumber: true })}
                  className="w-full rounded-xl border border-orange-200/80 bg-white px-3 py-2 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Infants
                </label>
                <input
                  type="number"
                  min={0}
                  {...register("infants", { valueAsNumber: true })}
                  className="w-full rounded-xl border border-orange-200/80 bg-white px-3 py-2 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Coupon Code (optional)
              </label>
              <input
                type="text"
                {...register("couponCode")}
                placeholder="SAVE10"
                className="w-full rounded-xl border border-orange-200/80 bg-white px-3 py-2 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15"
              />
            </div>

            {isRequestMode && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Message to Host (optional)
                </label>
                <textarea
                  rows={2}
                  {...register("message")}
                  placeholder="Introduce your trip briefly..."
                  className="w-full rounded-xl border border-orange-200/80 bg-white px-3 py-2 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15"
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Special Requests (optional)
              </label>
              <input
                type="text"
                {...register("specialRequests")}
                placeholder="Late check-in, extra pillow..."
                className="w-full rounded-xl border border-orange-200/80 bg-white px-3 py-2 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15"
              />
            </div>

            {quote?.nights > 0 && (
              <div className="space-y-1.5 rounded-2xl border border-orange-100 bg-brand-soft/45 p-3.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600">
                    Nightly total ({quote.nights} nights)
                  </span>
                  <span className="font-semibold text-slate-900">
                    {formatPrice(quote.nightlyTotal ?? breakdown.basePrice)}
                  </span>
                </div>
                {Number(quote.stayDiscount) > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Stay discount</span>
                    <span className="font-semibold">
                      -{formatPrice(quote.stayDiscount)}
                    </span>
                  </div>
                )}
                {Number(quote.couponDiscount) > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Coupon discount</span>
                    <span className="font-semibold">
                      -{formatPrice(quote.couponDiscount)}
                    </span>
                  </div>
                )}
                {Number(quote.cleaningFee) > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-600">Cleaning fee</span>
                    <span className="font-semibold text-slate-900">
                      {formatPrice(quote.cleaningFee)}
                    </span>
                  </div>
                )}
                {Number(quote.serviceFee) > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-600">Service fee</span>
                    <span className="font-semibold text-slate-900">
                      {formatPrice(quote.serviceFee)}
                    </span>
                  </div>
                )}
                {Number(quote.vat) > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-600">VAT</span>
                    <span className="font-semibold text-slate-900">
                      {formatPrice(quote.vat)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between border-t border-orange-200/70 pt-2 text-sm font-extrabold text-slate-900">
                  <span>Total</span>
                  <span className="text-brand">{formatPrice(quote.total)}</span>
                </div>
              </div>
            )}

            {(bookingError || quoteUnavailable || hasRangeConflict) && (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                {bookingError ||
                  quote?.problems?.[0] ||
                  "Unavailable or already booked dates."}
              </p>
            )}

            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-orange-200/80 bg-orange-50/50 p-3 text-xs leading-relaxed text-slate-700">
              <input
                type="checkbox"
                checked={acceptedPolicies}
                onChange={(e) => {
                  setAcceptedPolicies(e.target.checked);
                  if (e.target.checked) setPolicyError("");
                }}
                className="mt-0.5 h-4 w-4 shrink-0 accent-brand"
              />
              <span>
                I agree to the{" "}
                <Link
                  href="/terms"
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-brand underline"
                >
                  Terms &amp; Conditions
                </Link>
                ,{" "}
                <Link
                  href="/refund-policy"
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-brand underline"
                >
                  Return &amp; Refund Policy
                </Link>
                , and{" "}
                <Link
                  href="/privacy-policy"
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-brand underline"
                >
                  Privacy Policy
                </Link>
                .
              </span>
            </label>

            {policyError && (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                {policyError}
              </p>
            )}

            {/* <Button
              type="submit"
              className="w-full"
              disabled={
                bookingMutation.isPending ||
                hasRangeConflict ||
                quoteUnavailable ||
                !acceptedPolicies
              }
            ></Button> */}

            <Button
              type="submit"
              className="w-full"
              disabled={
                bookingMutation.isPending ||
                hasRangeConflict ||
                quoteUnavailable
              }
            >
              {bookingMutation.isPending
                ? "Creating booking..."
                : hasRangeConflict || quoteUnavailable
                  ? "Unavailable Dates"
                  : isRequestMode
                    ? "Request to Book"
                    : "Reserve Booking"}
            </Button>
          </form>

          {createdBooking && (
            <div className="mt-5 space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">
                  {createdBooking.code || "Booking Created"}
                </p>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                  {createdBooking.status}
                </span>
              </div>

              <p className="text-xs text-slate-700">{createdBooking.message}</p>

              {createdBooking.status === "PENDING_PAYMENT" ? (
                <div className="space-y-3 border-t border-emerald-200/80 pt-3">
                  <div className="flex items-center justify-between text-sm font-bold text-slate-900">
                    <span>Amount to Pay</span>
                    <span className="text-brand">
                      {formatPrice(bookingTotal)}
                    </span>
                  </div>

                  {walletBalance > 0 && (
                    <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={useWallet}
                        onChange={(e) => setUseWallet(e.target.checked)}
                        className="h-4 w-4 accent-brand"
                      />
                      <span>
                        Use Wallet Balance ({formatPrice(walletBalance)})
                      </span>
                    </label>
                  )}

                  {paymentError && (
                    <p className="rounded-lg bg-red-100 px-3 py-2 text-xs font-medium text-red-700">
                      {paymentError}
                    </p>
                  )}

                  {paymentInfo && (
                    <p className="rounded-lg bg-emerald-100 px-3 py-2 text-xs font-medium text-emerald-800">
                      {paymentInfo}
                    </p>
                  )}

                  <Button
                    type="button"
                    className="w-full"
                    disabled={paymentLoading}
                    onClick={handlePayNow}
                  >
                    {paymentLoading
                      ? "Redirecting to SSLCommerz..."
                      : useWallet
                        ? "Pay (Wallet + SSLCommerz)"
                        : "Pay with SSLCommerz"}
                  </Button>
                </div>
              ) : (
                <Link
                  href={`/bookings/${createdBooking.id}`}
                  className="block w-full rounded-xl bg-brand px-4 py-2.5 text-center text-xs font-bold text-white transition hover:bg-brand-dark"
                >
                  View Booking Details
                </Link>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
