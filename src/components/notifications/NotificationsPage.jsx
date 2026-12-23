"use client";
import { useState, useEffect } from "react";
import { useGet, usePost } from "@/hooks/useApi";
import { endpoints } from "@/lib/endpoints";
import Button from "@/components/shared/Button";
import Status from "@/components/shared/Status";
import { useAuth } from "@/components/providers/AuthProvider";

export default function NotificationsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [filter, setFilter] = useState("all");

  const { data, isLoading, error } = useGet(
    "notifications",
    endpoints.notifications,
    { status: filter === "all" ? undefined : filter }
  );
  const { data: unreadData } = useGet("notifications-unread", endpoints.notificationsUnreadCount);

  const readAllMutation = usePost(endpoints.notificationsReadAll, ["notifications", "notifications-unread"]);
  const readOneMutation = usePost(["notifications", "notifications-unread"]);

  const unreadCount = unreadData?.data?.unreadCount || unreadData?.data || 0;
  const notifications = data?.data?.notifications || data?.data || data?.notifications || [];

  const handleReadAll = () => readAllMutation.mutate({});
  const handleReadOne = (id) => readOneMutation.mutate(endpoints.notificationRead(id));

  if (authLoading) return <Status loading={true} />;

  if (!user) {
    return (
      <div className="mx-auto my-10 max-w-md rounded-3xl border border-brand-light bg-white p-8 shadow-sm text-center">
        <p className="text-slate-600">Please login to view notifications.</p>
        <Button className="mt-4" asChild>
          <a href="/login">Login</a>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-slate-900">Notifications</h1>
        {unreadCount > 0 && (
          <Button outline onClick={handleReadAll} size="sm">
            Mark all as read
          </Button>
        )}
      </div>

      <div className="flex gap-2 rounded-2xl bg-slate-100 p-1">
        {["all", "unread", "read"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-xl py-1.5 px-3 text-sm font-medium cursor-pointer transition ${
              filter === f ? "bg-white text-brand shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <Status loading={isLoading} error={error} empty={!notifications.length} emptyText="No notifications." />

      {!isLoading && !error && notifications.length > 0 && (
        <div className="divide-y divide-slate-100">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              className={`p-4 transition-colors ${
                notif.isRead ? "" : "bg-brand-soft/30"
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center ${
                    notif.type === "booking"
                      ? "bg-blue-100 text-blue-600"
                      : notif.type === "payment"
                      ? "bg-emerald-100 text-emerald-600"
                      : notif.type === "message"
                      ? "bg-brand-soft text-brand"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {notif.type === "booking" && (
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  )}
                  {notif.type === "payment" && (
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  )}
                  {notif.type === "message" && (
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h16M8 12l-5.5 5.5M8 12l-5.5-5.5" />
                    </svg>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className={`font-medium ${notif.isRead ? "text-slate-700" : "font-bold text-slate-900"}`}>
                      {notif.title}
                    </h4>
                    <span className="text-[11px] text-slate-400 whitespace-nowrap">
                      {notif.createdAt ? new Date(notif.createdAt).toLocaleDateString() : ""}
                    </span>
                  </div>
                  <p className={`mt-1 text-sm ${notif.isRead ? "text-slate-500" : "text-slate-700"}`}>
                    {notif.message}
                  </p>
                  {notif.listing && (
                    <p className="mt-1 text-xs text-brand font-medium">
                      {notif.listing.title}
                    </p>
                  )}
                </div>
                {!notif.isRead && (
                  <button
                    onClick={() => handleReadOne(notif.id)}
                    className="flex-shrink-0 h-5 w-5 rounded-full bg-brand-soft text-brand hover:bg-brand"
                    aria-label="Mark as read"
                  >
                    <svg className="h-3.5 w-3.5 mx-auto my-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}