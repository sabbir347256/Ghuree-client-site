"use client";
import { useState } from "react";
import Link from "next/link";
import { useGet, usePost } from "@/hooks/useApi";
import { endpoints } from "@/lib/endpoints";
import { toList } from "@/lib/normalize";
import Status from "@/components/shared/Status";
import Button from "@/components/shared/Button";
import ListingCard from "@/components/home/ListingCard";

const tabs = [
  { id: "overview", label: "Overview" },
  { id: "listings", label: "My Listings" },
  { id: "bookings", label: "Bookings" },
  { id: "earnings", label: "Earnings" },
  { id: "payouts", label: "Payouts" },
  { id: "reviews", label: "Reviews" },
];

export default function HostDashboard() {
  const [activeTab, setActiveTab] = useState("overview");

  const { data: listingsData, isLoading: listingsLoading, error: listingsError } = useGet(
    "host-listings",
    endpoints.hostListings
  );
  const { data: overviewData, isLoading: overviewLoading } = useGet("host-overview", endpoints.hostOverview);
  const { data: statsData } = useGet("host-stats", endpoints.hostStats);
  const { data: earningsData, isLoading: earningsLoading } = useGet("host-earnings", endpoints.hostEarnings);
  const { data: payoutsData, isLoading: payoutsLoading } = useGet("host-payouts", endpoints.hostPayouts);
  const { data: bookingsData, isLoading: bookingsLoading } = useGet("host-bookings", endpoints.hostBookings);
  const { data: reviewsData, isLoading: reviewsLoading } = useGet("host-reviews", endpoints.hostReviews);

  const becomeHostMutation = usePost(endpoints.becomeHost, ["host-listings", "host-overview", "host-stats"]);

  const listings = toList(listingsData);
  const bookings = bookingsData?.data?.bookings || bookingsData?.data || bookingsData?.bookings || [];
  const reviews = reviewsData?.data?.reviews || reviewsData?.data || reviewsData?.reviews || [];
  const payouts = payoutsData?.data?.payouts || payoutsData?.data || payoutsData?.payouts || [];
  const stats = statsData?.data?.stats || statsData?.data || statsData?.stats || {};
  const earnings = earningsData?.data?.earnings || earningsData?.data || earningsData?.earnings || {};
  const overview = overviewData?.data?.overview || overviewData?.data || overviewData?.overview || {};

  const renderOverview = () => (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-brand-light bg-brand-soft p-4">
          <p className="text-xs font-medium text-brand-dark">Total Listings</p>
          <p className="mt-1 text-2xl font-extrabold text-brand">{stats.totalListings || listings.length || 0}</p>
        </div>
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
          <p className="text-xs font-medium text-emerald-700">Active</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-600">{stats.activeListings || 0}</p>
        </div>
        <div className="rounded-2xl border border-amber-100 bg-amber-50 p-4">
          <p className="text-xs font-medium text-amber-700">Pending Review</p>
          <p className="mt-1 text-2xl font-extrabold text-amber-600">{stats.pendingListings || 0}</p>
        </div>
        <div className="rounded-2xl border border-brand-light bg-white p-4">
          <p className="text-xs font-medium text-slate-600">Total Bookings</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">{stats.totalBookings || bookings.length || 0}</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-brand-light bg-white p-4">
          <p className="text-xs font-medium text-slate-600">This Month Earnings</p>
          <p className="mt-1 text-2xl font-extrabold text-brand">
            BDT {Number(earnings.thisMonth || 0).toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
          <p className="text-xs font-medium text-emerald-700">Available for Payout</p>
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
            className="inline-flex items-center rounded-xl border border-brand px-4 py-2 text-sm font-semibold text-brand hover:bg-brand-soft"
          >
            Host Profile
          </Link>
          <Link
            href="/host?tab=bookings"
            className="inline-flex items-center rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-brand hover:text-brand"
          >
            Manage Bookings
          </Link>
        </div>
      </div>
    </div>
  );

  const renderListings = () => (
    <div>
      <Status loading={listingsLoading} error={listingsError} empty={!listings.length} emptyText="No listings yet." />
      {!listingsLoading && !listingsError && listings.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((item) => (
            <ListingCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );

  const renderBookings = () => (
    <div>
      <Status loading={bookingsLoading} error={null} empty={!bookings.length} emptyText="No bookings." />
      {!bookingsLoading && bookings.length > 0 && (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div key={b.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  {b.listing?.coverUrl && (
                    <img src={b.listing.coverUrl} alt={b.listing.title} className="h-16 w-16 rounded-xl object-cover" />
                  )}
                  <div>
                    <h3 className="font-bold text-slate-900">{b.listing?.title || "Booking"}</h3>
                    <p className="text-sm text-slate-600">
                      {b.checkIn} → {b.checkOut} • {b.guests} guests
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    b.status === "CONFIRMED" ? "bg-emerald-100 text-emerald-700" :
                    b.status === "PENDING" ? "bg-amber-100 text-amber-700" :
                    b.status === "CANCELLED" ? "bg-red-100 text-red-700" :
                    "bg-slate-100 text-slate-700"
                  }`}>
                    {b.status}
                  </span>
                  <p className="mt-1 font-bold text-brand">
                    BDT {Number(b.totalPrice || 0).toLocaleString()}
                  </p>
                </div>
              </div>
              {b.status === "PENDING" && (
                <div className="mt-4 flex gap-2">
                  <Button
                    outline
                    size="sm"
                    onClick={() => {}}
                  >
                    Accept
                  </Button>
                  <Button
                    outline
                    size="sm"
                    variant="destructive"
                    onClick={() => {}}
                  >
                    Decline
                  </Button>
                </div>
              )}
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
          <p className="text-xs font-medium text-brand-dark">Available Balance</p>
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
      <div className="rounded-3xl border border-brand-light bg-white p-6">
        <h3 className="font-bold text-slate-900">Earnings Breakdown</h3>
        <p className="mt-2 text-sm text-slate-600">Detailed earnings report coming soon...</p>
      </div>
    </div>
  );

  const renderPayouts = () => (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-slate-900">Payout History</h3>
        <Button outline size="sm" onClick={() => {}}>
          Request Payout
        </Button>
      </div>
      <Status loading={payoutsLoading} error={null} empty={!payouts.length} emptyText="No payouts yet." />
      {!payoutsLoading && payouts.length > 0 && (
        <div className="space-y-3">
          {payouts.map((p) => (
            <div key={p.id} className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-slate-900">
                    {p.method || "Bank Transfer"} • {p.status}
                  </p>
                  <p className="text-sm text-slate-500">
                    {p.createdAt ? new Date(p.createdAt).toLocaleDateString() : ""}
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
      <Status loading={reviewsLoading} error={null} empty={!reviews.length} emptyText="No reviews yet." />
      {!reviewsLoading && reviews.length > 0 && (
        <div className="space-y-4">
          {reviews.map((r) => (
            <div key={r.id} className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-slate-900">{r.listing?.title || "Review"}</h4>
                    <span className="text-sm font-semibold text-brand">
                      {Number(r.rating || 0).toFixed(1)}★
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{r.comment}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    By {r.user?.firstName} {r.user?.lastName} • {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : ""}
                  </p>
                </div>
                {!r.hostReply && (
                  <Button outline size="sm" onClick={() => {}}>
                    Reply
                  </Button>
                )}
                {r.hostReply && (
                  <div className="mt-2 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
                    <p className="font-medium text-brand">Your reply:</p>
                    <p>{r.hostReply}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-8">
      {becomeHostMutation.isSuccess && (
        <p className="text-sm font-semibold text-emerald-600">Host mode activated.</p>
      )}

      <div className="flex flex-wrap gap-2 rounded-2xl bg-slate-100 p-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-xl py-1.5 px-3 text-sm font-medium cursor-pointer transition ${
              activeTab === tab.id ? "bg-white text-brand shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "overview" && renderOverview()}
      {activeTab === "listings" && renderListings()}
      {activeTab === "bookings" && renderBookings()}
      {activeTab === "earnings" && renderEarnings()}
      {activeTab === "payouts" && renderPayouts()}
      {activeTab === "reviews" && renderReviews()}
    </div>
  );
}