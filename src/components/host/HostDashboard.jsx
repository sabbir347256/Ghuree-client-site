"use client";

import { useState } from "react";
import Link from "next/link";
import { useGet, usePost, useDelete } from "@/hooks/useApi";
import { endpoints } from "@/lib/endpoints";
import { toList } from "@/lib/normalize";
import Status from "@/components/shared/Status";
import Button from "@/components/shared/Button";
import ListingCard from "@/components/home/ListingCard";

const tabs = [
  { id: "overview", label: "Overview" },
  { id: "listings", label: "My Listings" },
  { id: "bookings", label: "Bookings" },
  { id: "packages", label: "Packages" },
  { id: "package-bookings", label: "Package Bookings" },
  { id: "earnings", label: "Earnings" },
  { id: "payouts", label: "Payouts" },
  { id: "reviews", label: "Reviews" },
];

const bookingFilters = [
  "all",
  "requests",
  "today",
  "hosting",
  "upcoming",
  "past",
  "cancelled",
];

const pkgBookingStatuses = [
  "",
  "REQUESTED",
  "CONFIRMED",
  "DECLINED",
  "CANCELLED",
  "COMPLETED",
];

export default function HostDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [bookingFilter, setBookingFilter] = useState("all");
  const [pkgStatus, setPkgStatus] = useState("");
  const [payoutAmount, setPayoutAmount] = useState("");
  const [replyText, setReplyText] = useState({});
  const [actionId, setActionId] = useState(null);

  const {
    data: listingsData,
    isLoading: listingsLoading,
    error: listingsError,
  } = useGet("host-listings", endpoints.hostListings);
  const { data: overviewData } = useGet(
    "host-overview",
    endpoints.hostOverview,
  );
  const { data: statsData } = useGet("host-stats", endpoints.hostStats);
  const { data: earningsData } = useGet(
    "host-earnings",
    endpoints.hostEarnings,
  );
  const { data: payoutsData, isLoading: payoutsLoading } = useGet(
    "host-payouts",
    endpoints.hostPayouts,
    { page: 1, limit: 20 },
  );
  const { data: bookingsData, isLoading: bookingsLoading } = useGet(
    ["host-bookings", bookingFilter],
    endpoints.hostBookings,
    { page: 1, limit: 20, filter: bookingFilter },
  );
  const { data: reviewsData, isLoading: reviewsLoading } = useGet(
    "host-reviews",
    endpoints.hostReviews,
    { page: 1, limit: 20 },
  );
  const { data: packagesData, isLoading: packagesLoading } = useGet(
    "host-packages",
    "/api/v1/host/packages",
  );
  const { data: pkgBookingsData, isLoading: pkgBookingsLoading } = useGet(
    ["host-package-bookings", pkgStatus],
    "/api/v1/host/package-bookings",
    { page: 1, limit: 20, ...(pkgStatus ? { status: pkgStatus } : {}) },
  );

  const actionPost = usePost(null, [
    "host-bookings",
    "host-listings",
    "host-payouts",
    "host-earnings",
    "host-reviews",
    "host-packages",
    "host-package-bookings",
    "host-stats",
    "host-overview",
  ]);
  const deleteMutation = useDelete([
    "host-listings",
    "host-packages",
    "host-stats",
  ]);

  const listings = toList(listingsData);
  const packages = toList(packagesData);
  const bookings =
    bookingsData?.data?.bookings ||
    bookingsData?.data ||
    bookingsData?.bookings ||
    [];
  const pkgBookings =
    pkgBookingsData?.data?.bookings ||
    pkgBookingsData?.data ||
    pkgBookingsData?.bookings ||
    [];
  const reviews =
    reviewsData?.data?.reviews ||
    reviewsData?.data ||
    reviewsData?.reviews ||
    [];
  const payouts =
    payoutsData?.data?.payouts ||
    payoutsData?.data ||
    payoutsData?.payouts ||
    [];
  const stats =
    statsData?.data?.stats || statsData?.data || statsData?.stats || {};
  const earnings =
    earningsData?.data?.earnings ||
    earningsData?.data ||
    earningsData?.earnings ||
    {};
  const overview =
    overviewData?.data?.overview ||
    overviewData?.data ||
    overviewData?.overview ||
    {};

  const handleBookingAction = (id, action) => {
    let body = {};
    if (action === "decline" || action === "cancel") {
      const reason = window.prompt(`Enter reason to ${action}:`);
      if (!reason) return;
      body = { reason };
    }
    setActionId(`${id}-${action}`);
    actionPost.mutate(
      { url: `/api/v1/host/bookings/${id}/${action}`, body },
      { onSettled: () => setActionId(null) },
    );
  };

  const handleListingSubmit = (id) => {
    setActionId(`submit-${id}`);
    actionPost.mutate(
      { url: `/api/v1/host/listings/${id}/submit`, body: {} },
      { onSettled: () => setActionId(null) },
    );
  };

  const handleListingVisibility = (id, currentlyHidden) => {
    setActionId(`vis-${id}`);
    actionPost.mutate(
      {
        url: `/api/v1/host/listings/${id}/visibility`,
        body: { hidden: !currentlyHidden },
      },
      { onSettled: () => setActionId(null) },
    );
  };

  const handleListingDelete = (id) => {
    if (!window.confirm("Delete this listing?")) return;
    deleteMutation.mutate({ url: `/api/v1/host/listings/${id}` });
  };

  const handlePackageSubmit = (id) => {
    actionPost.mutate({
      url: `/api/v1/host/packages/${id}/submit`,
      body: {},
    });
  };

  const handlePackageDelete = (id) => {
    if (!window.confirm("Delete this package?")) return;
    deleteMutation.mutate({ url: `/api/v1/host/packages/${id}` });
  };

  const handlePkgBookingAction = (id, action) => {
    actionPost.mutate({
      url: `/api/v1/host/package-bookings/${id}/${action}`,
      body: {},
    });
  };

  const handleRequestPayout = (e) => {
    e.preventDefault();
    const amount = Number(payoutAmount);
    if (!amount || amount <= 0) return;
    actionPost.mutate(
      { url: "/api/v1/host/payouts", body: { amount } },
      { onSuccess: () => setPayoutAmount("") },
    );
  };

  const handleReviewReply = (id) => {
    const reply = (replyText[id] || "").trim();
    if (!reply) return;
    actionPost.mutate(
      { url: `/api/v1/host/reviews/${id}/reply`, body: { reply } },
      {
        onSuccess: () => setReplyText((prev) => ({ ...prev, [id]: "" })),
      },
    );
  };

  const renderOverview = () => (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-brand-light bg-brand-soft p-4">
          <p className="text-xs font-medium text-brand-dark">Total Listings</p>
          <p className="mt-1 text-2xl font-extrabold text-brand">
            {stats.totalListings ??
              overview.totalListings ??
              listings.length ??
              0}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
          <p className="text-xs font-medium text-emerald-700">Active</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-600">
            {stats.activeListings ?? overview.activeListings ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-100 bg-amber-50 p-4">
          <p className="text-xs font-medium text-amber-700">Pending Review</p>
          <p className="mt-1 text-2xl font-extrabold text-amber-600">
            {stats.pendingListings ?? overview.pendingListings ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-brand-light bg-white p-4">
          <p className="text-xs font-medium text-slate-600">Total Bookings</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">
            {stats.totalBookings ??
              overview.totalBookings ??
              bookings.length ??
              0}
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-brand-light bg-white p-4">
          <p className="text-xs font-medium text-slate-600">
            This Month Earnings
          </p>
          <p className="mt-1 text-2xl font-extrabold text-brand">
            BDT {Number(earnings.thisMonth || 0).toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
          <p className="text-xs font-medium text-emerald-700">
            Available for Payout
          </p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-600">
            BDT {Number(earnings.available || 0).toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl border border-brand-light bg-white p-4">
          <p className="text-xs font-medium text-slate-600">Total Earnings</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">
            BDT {Number(earnings.total || 0).toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl border border-brand-light bg-white p-4">
          <p className="text-xs font-medium text-slate-600">Avg Rating</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">
            {Number(stats.avgRating || 0).toFixed(1)}
            <span className="text-brand">★</span>
          </p>
        </div>
      </div>

      <div className="rounded-3xl border border-brand-light bg-brand-soft p-6">
        <h3 className="font-bold text-slate-900">Quick Actions</h3>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/host/new"
            className="inline-flex items-center rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark"
          >
            + Add Listing
          </Link>
          <Link
            href="/host/profile"
            className="inline-flex items-center rounded-xl border border-brand px-4 py-2 text-sm font-semibold text-brand hover:bg-white"
          >
            Host Profile
          </Link>
          <button
            type="button"
            onClick={() => setActiveTab("bookings")}
            className="inline-flex cursor-pointer items-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-brand hover:text-brand"
          >
            Manage Bookings
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("packages")}
            className="inline-flex cursor-pointer items-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-brand hover:text-brand"
          >
            Manage Packages
          </button>
        </div>
      </div>
    </div>
  );

  const renderListings = () => (
    <div>
      <Status
        loading={listingsLoading}
        error={listingsError}
        empty={!listings.length}
        emptyText="No listings yet."
      />
      {!listingsLoading && !listingsError && listings.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((item) => (
            <div
              key={item.id}
              className="space-y-2 rounded-2xl border border-orange-100 bg-white p-3"
            >
              <ListingCard item={item} />
              <div className="flex flex-wrap gap-2 pt-1">
                <Button
                  outline
                  size="sm"
                  disabled={actionId === `submit-${item.id}`}
                  onClick={() => handleListingSubmit(item.id)}
                >
                  Submit
                </Button>
                <Button
                  outline
                  size="sm"
                  disabled={actionId === `vis-${item.id}`}
                  onClick={() => handleListingVisibility(item.id, item.hidden)}
                >
                  {item.hidden ? "Show" : "Hide"}
                </Button>
                <Button
                  outline
                  size="sm"
                  onClick={() => handleListingDelete(item.id)}
                >
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderBookings = () => (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {bookingFilters.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setBookingFilter(f)}
            className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold capitalize transition ${
              bookingFilter === f
                ? "bg-brand text-white"
                : "border border-orange-100 bg-white text-slate-600 hover:text-brand"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <Status
        loading={bookingsLoading}
        error={null}
        empty={!bookings.length}
        emptyText="No bookings found."
      />
      {!bookingsLoading && bookings.length > 0 && (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div
              key={b.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  {b.listing?.coverUrl && (
                    <img
                      src={b.listing.coverUrl}
                      alt={b.listing.title}
                      className="h-16 w-16 rounded-xl object-cover"
                    />
                  )}
                  <div>
                    <h3 className="font-bold text-slate-900">
                      {b.listing?.title || "Booking"}
                    </h3>
                    <p className="text-sm text-slate-600">
                      {b.checkIn} → {b.checkOut} • {b.guests} guests
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      b.status === "CONFIRMED"
                        ? "bg-emerald-100 text-emerald-700"
                        : b.status === "PENDING"
                          ? "bg-amber-100 text-amber-700"
                          : b.status === "CANCELLED" || b.status === "DECLINED"
                            ? "bg-red-100 text-red-700"
                            : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {b.status}
                  </span>
                  <p className="mt-1 font-bold text-brand">
                    BDT {Number(b.totalPrice || 0).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {b.status === "PENDING" && (
                  <>
                    <Button
                      size="sm"
                      disabled={actionId === `${b.id}-accept`}
                      onClick={() => handleBookingAction(b.id, "accept")}
                    >
                      Accept
                    </Button>
                    <Button
                      outline
                      size="sm"
                      disabled={actionId === `${b.id}-decline`}
                      onClick={() => handleBookingAction(b.id, "decline")}
                    >
                      Decline
                    </Button>
                  </>
                )}
                {b.status === "CONFIRMED" && (
                  <>
                    <Button
                      size="sm"
                      disabled={actionId === `${b.id}-check-in`}
                      onClick={() => handleBookingAction(b.id, "check-in")}
                    >
                      Check-in
                    </Button>
                    <Button
                      outline
                      size="sm"
                      disabled={actionId === `${b.id}-cancel`}
                      onClick={() => handleBookingAction(b.id, "cancel")}
                    >
                      Cancel
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderPackages = () => (
    <div>
      <Status
        loading={packagesLoading}
        error={null}
        empty={!packages.length}
        emptyText="No packages yet."
      />
      {!packagesLoading && packages.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className="space-y-3 rounded-2xl border border-orange-100 bg-white p-5 shadow-xs"
            >
              <div>
                <h4 className="font-bold text-slate-900">{pkg.title}</h4>
                <p className="text-xs text-slate-500">
                  {pkg.destination} • {pkg.durationDays}D/{pkg.durationNights}N
                </p>
              </div>
              <p className="font-extrabold text-brand">
                BDT {Number(pkg.pricePerPerson || 0).toLocaleString()}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={() => handlePackageSubmit(pkg.id)}>
                  Submit
                </Button>
                <Button
                  outline
                  size="sm"
                  onClick={() => handlePackageDelete(pkg.id)}
                >
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderPackageBookings = () => (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {pkgBookingStatuses.map((s) => (
          <button
            key={s || "ALL"}
            type="button"
            onClick={() => setPkgStatus(s)}
            className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition ${
              pkgStatus === s
                ? "bg-brand text-white"
                : "border border-orange-100 bg-white text-slate-600 hover:text-brand"
            }`}
          >
            {s || "ALL"}
          </button>
        ))}
      </div>

      <Status
        loading={pkgBookingsLoading}
        error={null}
        empty={!pkgBookings.length}
        emptyText="No package bookings."
      />
      {!pkgBookingsLoading && pkgBookings.length > 0 && (
        <div className="space-y-3">
          {pkgBookings.map((pb) => (
            <div
              key={pb.id}
              className="rounded-2xl border border-orange-100 bg-white p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="font-bold text-slate-900">
                    {pb.package?.title || "Package Booking"}
                  </h4>
                  <p className="text-xs text-slate-500">Status: {pb.status}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {pb.status === "REQUESTED" && (
                    <>
                      <Button
                        size="sm"
                        onClick={() => handlePkgBookingAction(pb.id, "confirm")}
                      >
                        Confirm
                      </Button>
                      <Button
                        outline
                        size="sm"
                        onClick={() => handlePkgBookingAction(pb.id, "decline")}
                      >
                        Decline
                      </Button>
                    </>
                  )}
                  {pb.status === "CONFIRMED" && (
                    <Button
                      size="sm"
                      onClick={() => handlePkgBookingAction(pb.id, "complete")}
                    >
                      Complete
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderEarnings = () => (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-brand-light bg-brand-soft p-6">
          <p className="text-xs font-medium text-brand-dark">
            Available Balance
          </p>
          <p className="mt-2 text-3xl font-extrabold text-brand">
            BDT {Number(earnings.available || 0).toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-6">
          <p className="text-xs font-medium text-emerald-700">This Month</p>
          <p className="mt-2 text-3xl font-extrabold text-emerald-600">
            BDT {Number(earnings.thisMonth || 0).toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl border border-brand-light bg-white p-6">
          <p className="text-xs font-medium text-slate-600">Total Earnings</p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            BDT {Number(earnings.total || 0).toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );

  const renderPayouts = () => (
    <div className="space-y-5">
      <form
        onSubmit={handleRequestPayout}
        className="flex flex-wrap items-center gap-3 rounded-2xl border border-orange-100 bg-brand-soft/50 p-4"
      >
        <input
          type="number"
          min={1}
          value={payoutAmount}
          onChange={(e) => setPayoutAmount(e.target.value)}
          placeholder="Amount (BDT)"
          className="flex-1 min-w-44 rounded-xl border border-orange-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-brand"
        />
        <Button type="submit" size="sm" disabled={actionPost.isPending}>
          Request Payout
        </Button>
      </form>

      <Status
        loading={payoutsLoading}
        error={null}
        empty={!payouts.length}
        emptyText="No payouts yet."
      />
      {!payoutsLoading && payouts.length > 0 && (
        <div className="space-y-3">
          {payouts.map((p) => (
            <div
              key={p.id}
              className="rounded-2xl border border-slate-200 bg-white p-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-slate-900">
                    {p.method || "Bank Transfer"} • {p.status}
                  </p>
                  <p className="text-sm text-slate-500">
                    {p.createdAt
                      ? new Date(p.createdAt).toLocaleDateString()
                      : ""}
                  </p>
                </div>
                <p className="font-bold text-brand">
                  BDT {Number(p.amount || 0).toLocaleString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderReviews = () => (
    <div>
      <Status
        loading={reviewsLoading}
        error={null}
        empty={!reviews.length}
        emptyText="No reviews yet."
      />
      {!reviewsLoading && reviews.length > 0 && (
        <div className="space-y-4">
          {reviews.map((r) => (
            <div
              key={r.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-slate-900">
                      {r.listing?.title || "Review"}
                    </h4>
                    <span className="text-sm font-semibold text-brand">
                      {Number(r.rating || 0).toFixed(1)}★
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{r.comment}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    By {r.user?.firstName} {r.user?.lastName} •{" "}
                    {r.createdAt
                      ? new Date(r.createdAt).toLocaleDateString()
                      : ""}
                  </p>
                </div>
              </div>

              {r.hostReply ? (
                <div className="rounded-xl bg-brand-soft p-3 text-sm text-slate-700">
                  <p className="font-medium text-brand">Your reply:</p>
                  <p>{r.hostReply}</p>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={replyText[r.id] || ""}
                    onChange={(e) =>
                      setReplyText((prev) => ({
                        ...prev,
                        [r.id]: e.target.value,
                      }))
                    }
                    placeholder="Write a reply..."
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                  />
                  <Button
                    size="sm"
                    disabled={actionPost.isPending}
                    onClick={() => handleReviewReply(r.id)}
                  >
                    Reply
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2 rounded-2xl bg-slate-100 p-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`cursor-pointer rounded-xl px-3 py-1.5 text-sm font-medium transition ${
              activeTab === tab.id
                ? "bg-white text-brand shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "overview" && renderOverview()}
      {activeTab === "listings" && renderListings()}
      {activeTab === "bookings" && renderBookings()}
      {activeTab === "packages" && renderPackages()}
      {activeTab === "package-bookings" && renderPackageBookings()}
      {activeTab === "earnings" && renderEarnings()}
      {activeTab === "payouts" && renderPayouts()}
      {activeTab === "reviews" && renderReviews()}
    </div>
  );
}
