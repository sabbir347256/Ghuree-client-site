"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useGet, usePost } from "@/hooks/useApi";
import { endpoints } from "@/lib/endpoints";
import { toItem } from "@/lib/normalize";
import Status from "@/components/shared/Status";
import Button from "@/components/shared/Button";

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
  const todayStr = new Date().toISOString().split("T")[0];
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
  const [activeImg, setActiveImg] = useState(0);
  const [activeTab, setActiveTab] = useState("overview");
  const [reviewsPage, setReviewsPage] = useState(1);
  const [showReport, setShowReport] = useState(false);
  const [calendarOffset, setCalendarOffset] = useState(0);
  const [mapMode, setMapMode] = useState("map");

  const { register, handleSubmit, watch, reset, setValue } = useForm({
    defaultValues: {
      checkIn: "",
      checkOut: "",
      adults: 1,
      children: 0,
      infants: 0,
      rooms: 1,
      couponCode: "",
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
    { from: checkIn || new Date().toISOString().split("T")[0], months: 6 },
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
    checkIn && checkOut
      ? {
          checkIn,
          checkOut,
          adults,
          children,
          infants,
          rooms,
          couponCode: couponCode || undefined,
        }
      : undefined,
  );

  const bookingMutation = usePost(endpoints.bookings, ["my-bookings"]);
  const reportMutation = usePost(endpoints.listingReport(id));

  const blockedSet = useMemo(() => {
    const raw =
      calendarData?.data?.blockedDates ||
      calendarData?.data?.unavailableDates ||
      calendarData?.blockedDates ||
      [];
    const set = new Set();
    if (Array.isArray(raw)) {
      raw.forEach((entry) => {
        if (typeof entry === "string") set.add(entry.slice(0, 10));
        else if (entry?.date) set.add(String(entry.date).slice(0, 10));
      });
    }
    return set;
  }, [calendarData]);

  const handleSelectDate = (dateStr) => {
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

  const onBook = (values) => {
    bookingMutation.mutate(
      {
        listingId: item.id,
        checkIn: values.checkIn,
        checkOut: values.checkOut,
        guests:
          Number(values.adults) +
          Number(values.children) +
          Number(values.infants),
        adults: Number(values.adults),
        children: Number(values.children),
        infants: Number(values.infants),
        rooms: Number(values.rooms),
        couponCode: values.couponCode || undefined,
      },
      { onSuccess: () => reset() },
    );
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
          {item.isInstant && (
            <span className="rounded-full bg-brand px-3 py-1 font-semibold text-white">
              Instant Book
            </span>
          )}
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

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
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

          {activeTab === "calendar" && (
            <div className="rounded-3xl border border-orange-100 bg-white p-6 shadow-xs">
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
                        Click dates to select your check-in and check-out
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
                    {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                      (d) => (
                        <div key={d} className="py-1">
                          {d}
                        </div>
                      ),
                    )}
                  </div>

                  <div className="grid grid-cols-7 gap-1.5">
                    {monthCells.map((cell) => {
                      if (cell.empty) {
                        return <div key={cell.key} className="h-11" />;
                      }
                      const disabled = cell.isPast || cell.isBlocked;
                      return (
                        <button
                          key={cell.key}
                          type="button"
                          disabled={disabled}
                          onClick={cell.onClick}
                          className={`h-11 rounded-xl text-sm font-semibold transition-all ${
                            cell.isSelected
                              ? "bg-brand text-white shadow-xs"
                              : cell.inRange
                                ? "bg-brand-soft text-brand"
                                : cell.isBlocked
                                  ? "cursor-not-allowed bg-orange-50 text-orange-300 line-through"
                                  : cell.isPast
                                    ? "cursor-not-allowed text-slate-300"
                                    : "cursor-pointer border border-orange-100 bg-white text-slate-800 hover:border-brand hover:text-brand"
                          }`}
                        >
                          {cell.day}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-4 border-t border-orange-100 pt-3 text-xs font-medium text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-3 w-3 rounded-sm bg-brand" />
                      Selected
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-3 w-3 rounded-sm bg-brand-soft ring-1 ring-brand/30" />
                      Stay range
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-3 w-3 rounded-sm bg-orange-100" />
                      Booked / Blocked
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <aside className="sticky top-24 h-fit rounded-3xl border border-orange-200/80 bg-white p-6 shadow-lg shadow-brand/5">
          <div className="flex items-baseline justify-between border-b border-orange-100 pb-4">
            <div>
              <span className="text-2xl font-extrabold text-brand">
                {quoteData?.data?.totalPrice
                  ? formatPrice(quoteData.data.totalPrice)
                  : formatPrice(item.price)}
              </span>
              <span className="ml-1 text-sm font-medium text-slate-500">
                / day
              </span>
            </div>
            {item.rating > 0 && (
              <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-slate-800">
                <span className="text-brand">★</span>{" "}
                {Number(item.rating).toFixed(2)} ({item.reviewCount})
              </span>
            )}
          </div>

          {quoteData?.data?.breakdown && (
            <div className="mt-4 space-y-1.5 rounded-2xl border border-orange-100 bg-brand-soft/45 p-3.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-600">Base Price</span>
                <span className="font-semibold text-slate-900">
                  {formatPrice(quoteData.data.breakdown.basePrice)}
                </span>
              </div>
              {quoteData.data.breakdown.weekendSurcharge && (
                <div className="flex justify-between text-brand">
                  <span>Weekend Surcharge</span>
                  <span className="font-semibold">
                    +{formatPrice(quoteData.data.breakdown.weekendSurcharge)}
                  </span>
                </div>
              )}
              {quoteData.data.breakdown.cleaningFee && (
                <div className="flex justify-between">
                  <span className="text-slate-600">Cleaning Fee</span>
                  <span className="font-semibold text-slate-900">
                    {formatPrice(quoteData.data.breakdown.cleaningFee)}
                  </span>
                </div>
              )}
              {quoteData.data.breakdown.serviceFee && (
                <div className="flex justify-between">
                  <span className="text-slate-600">Service Fee</span>
                  <span className="font-semibold text-slate-900">
                    {formatPrice(quoteData.data.breakdown.serviceFee)}
                  </span>
                </div>
              )}
              {quoteData.data.breakdown.discount && (
                <div className="flex justify-between text-emerald-600">
                  <span>Discount</span>
                  <span className="font-semibold">
                    -{formatPrice(quoteData.data.breakdown.discount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between border-t border-orange-200/70 pt-2 text-sm font-extrabold text-slate-900">
                <span>Total</span>
                <span className="text-brand">
                  {formatPrice(
                    quoteData.data.totalPrice || quoteData.data.breakdown.total,
                  )}
                </span>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit(onBook)} className="mt-5 space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Check-in
                </label>
                <input
                  type="date"
                  {...register("checkIn", { required: true })}
                  min={new Date().toISOString().split("T")[0]}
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
                  min={checkIn || new Date().toISOString().split("T")[0]}
                  className="w-full rounded-xl border border-orange-200/80 bg-white px-3 py-2 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15"
                />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Adults
                </label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  {...register("adults", {
                    required: true,
                    valueAsNumber: true,
                  })}
                  className="w-full rounded-xl border border-orange-200/80 px-2.5 py-2 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Children
                </label>
                <input
                  type="number"
                  min={0}
                  max={10}
                  {...register("children", { valueAsNumber: true })}
                  className="w-full rounded-xl border border-orange-200/80 px-2.5 py-2 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Infants
                </label>
                <input
                  type="number"
                  min={0}
                  max={5}
                  {...register("infants", { valueAsNumber: true })}
                  className="w-full rounded-xl border border-orange-200/80 px-2.5 py-2 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Rooms
                </label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  {...register("rooms", {
                    required: true,
                    valueAsNumber: true,
                  })}
                  className="w-full rounded-xl border border-orange-200/80 px-2.5 py-2 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Coupon Code
              </label>
              <input
                type="text"
                {...register("couponCode")}
                placeholder="Enter coupon"
                className="w-full rounded-xl border border-orange-200/80 px-3 py-2 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15"
              />
            </div>

            <div className="flex items-center justify-between rounded-xl bg-orange-50/70 px-3.5 py-2 text-xs font-medium text-slate-700">
              <span>
                Total guests:{" "}
                <strong className="text-slate-900">
                  {Number(adults) + Number(children) + Number(infants)}
                </strong>
              </span>
              {quoteData?.data?.totalPrice && (
                <span className="font-bold text-brand">
                  {formatPrice(quoteData.data.totalPrice)} total
                </span>
              )}
            </div>

            {bookingMutation.isError && (
              <p className="text-xs font-medium text-red-600">
                {bookingMutation.error?.response?.data?.message ||
                  "Booking failed. Please login."}
              </p>
            )}
            {bookingMutation.isSuccess && (
              <p className="text-xs font-semibold text-emerald-600">
                Booking confirmed.
              </p>
            )}

            <Button
              type="submit"
              disabled={bookingMutation.isPending || !checkIn || !checkOut}
              className="w-full py-2.5"
            >
              {bookingMutation.isPending ? "Booking..." : "Reserve Now"}
            </Button>

            <button
              type="button"
              onClick={() => setShowReport(!showReport)}
              className="mt-2 w-full cursor-pointer text-xs font-medium text-slate-500 underline transition hover:text-brand"
            >
              {showReport ? "Hide" : "Report this listing"}
            </button>

            {showReport && (
              <div className="mt-3 space-y-3 rounded-2xl border border-orange-200 bg-brand-soft/40 p-3.5">
                <ReportForm
                  onSubmit={onReport}
                  onCancel={() => setShowReport(false)}
                />
              </div>
            )}
          </form>
        </aside>
      </div>
    </div>
  );
}

function ReportForm({ onSubmit, onCancel }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues: { reason: "", details: "" } });
  const reasons = [
    "Misleading information",
    "Inappropriate content",
    "Fake listing",
    "Discrimination",
    "Safety concern",
    "Other",
  ];
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">
          Reason
        </label>
        <select
          {...register("reason", { required: true })}
          className="w-full rounded-xl border border-orange-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand"
        >
          <option value="">Select a reason</option>
          {reasons.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
        {errors.reason && (
          <p className="mt-1 text-xs text-red-600">{errors.reason.message}</p>
        )}
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">
          Details
        </label>
        <textarea
          {...register("details", { required: true })}
          rows={3}
          className="w-full rounded-xl border border-orange-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand"
          placeholder="Provide additional details..."
        />
        {errors.details && (
          <p className="mt-1 text-xs text-red-600">{errors.details.message}</p>
        )}
      </div>
      <div className="flex gap-2">
        <Button type="submit" className="flex-1" size="sm">
          Submit Report
        </Button>
        <Button
          type="button"
          outline
          onClick={onCancel}
          className="flex-1"
          size="sm"
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
