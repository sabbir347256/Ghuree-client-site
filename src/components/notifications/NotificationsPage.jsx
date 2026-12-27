"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useGet, usePost } from "@/hooks/useApi";
import { endpoints } from "@/lib/endpoints";
import api from "@/lib/axios";
import Button from "@/components/shared/Button";
import Status from "@/components/shared/Status";
import { useAuth } from "@/components/providers/AuthProvider";

function extractNotifications(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data?.items)) return payload.data.items;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.data?.notifications))
    return payload.data.notifications;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.notifications)) return payload.notifications;
  return [];
}

function extractUnreadCount(payload, metaUnread) {
  if (typeof payload?.count === "number") return payload.count;
  if (typeof payload?.data?.count === "number") return payload.data.count;
  if (typeof payload?.data?.unreadCount === "number")
    return payload.data.unreadCount;
  if (typeof payload?.unreadCount === "number") return payload.unreadCount;
  if (typeof payload?.data === "number") return payload.data;
  if (typeof metaUnread === "number") return metaUnread;
  return 0;
}

function getNotificationCategory(type = "") {
  const t = String(type).toLowerCase();
  if (t.includes("booking")) return "booking";
  if (t.includes("payment") || t.includes("payout")) return "payment";
  if (t.includes("message")) return "message";
  return "other";
}

function getNotificationHref(notif) {
  const data = notif?.data || {};
  if (data.conversationId)
    return `/messages?conversation=${data.conversationId}`;
  if (data.listingId) return `/host/listings/${data.listingId}`;
  if (data.bookingId) return `/bookings/${data.bookingId}`;
  return null;
}

export default function NotificationsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);

  const queryParams = useMemo(() => ({ page, limit: 20 }), [page]);
  const emptyParams = useMemo(() => ({}), []);

  const {
    data,
    isLoading,
    error,
    refetch: refetchNotifications,
  } = useGet(
    ["notifications", page],
    user ? endpoints.notifications : "",
    queryParams,
    { refetchInterval: user ? 10000 : false },
  );

  const { data: unreadData, refetch: refetchUnread } = useGet(
    "notifications-unread",
    user ? endpoints.notificationsUnreadCount : "",
    emptyParams,
    { refetchInterval: user ? 10000 : false },
  );

  const readAllMutation = usePost(endpoints.notificationsReadAll, [
    "notifications",
    "notifications-unread",
  ]);

  const readOneMutation = useMutation({
    mutationFn: async (id) => {
      const url = endpoints.notificationRead(id);
      const { data: res } = await api.post(url);
      return res;
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["notifications"] }),
        queryClient.invalidateQueries({ queryKey: ["notifications-unread"] }),
      ]);
    },
  });

  const metaUnread = data?.meta?.unread ?? data?.data?.meta?.unread;
  const unreadCount = extractUnreadCount(unreadData, metaUnread);
  const allNotifications = useMemo(() => extractNotifications(data), [data]);

  const notifications = useMemo(() => {
    if (filter === "unread") return allNotifications.filter((n) => !n.isRead);
    if (filter === "read")
      return allNotifications.filter((n) => Boolean(n.isRead));
    return allNotifications;
  }, [allNotifications, filter]);

  const meta = data?.meta || data?.data?.meta || {};
  const totalPages = Number(meta?.totalPages || 1);

  const handleReadAll = () => {
    readAllMutation.mutate(
      {},
      {
        onSuccess: async () => {
          await Promise.all([refetchNotifications(), refetchUnread()]);
        },
      },
    );
  };

  const handleReadOne = (id) => {
    if (!id) return;
    readOneMutation.mutate(id);
  };

  if (authLoading) return <Status loading={true} />;

  if (!user) {
    return (
      <div className="mx-auto my-10 max-w-md rounded-3xl border border-brand-light bg-white p-8 text-center shadow-sm">
        <p className="text-slate-600">Please login to view notifications.</p>
        <Link
          href="/login"
          className="mt-4 inline-flex items-center justify-center rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
        >
          Login
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-extrabold text-slate-900">
            Notifications
          </h1>
          {unreadCount > 0 && (
            <span className="rounded-full bg-brand px-2.5 py-0.5 text-xs font-semibold text-white">
              {unreadCount}
            </span>
          )}
        </div>
        {unreadCount > 0 && (
          <Button
            outline
            onClick={handleReadAll}
            size="sm"
            disabled={readAllMutation.isPending}
          >
            {readAllMutation.isPending ? "Updating..." : "Mark all as read"}
          </Button>
        )}
      </div>

      <div className="flex gap-2 rounded-2xl bg-slate-100 p-1">
        {["all", "unread", "read"].map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`cursor-pointer rounded-xl px-3 py-1.5 text-sm font-medium transition ${
              filter === f
                ? "bg-white text-brand shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <Status
        loading={isLoading}
        error={error}
        empty={!notifications.length}
        emptyText="No notifications."
      />

      {!isLoading && !error && notifications.length > 0 && (
        <div className="overflow-hidden rounded-3xl border border-brand-light bg-white shadow-sm">
          <div className="divide-y divide-slate-100">
            {notifications.map((notif) => {
              const category = getNotificationCategory(notif.type);
              const href = getNotificationHref(notif);
              const contentText = notif.body || notif.message || "";

              return (
                <div
                  key={notif.id}
                  className={`p-4 transition-colors ${
                    notif.isRead ? "bg-white" : "bg-brand-soft/30"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full ${
                        category === "booking"
                          ? "bg-blue-100 text-blue-600"
                          : category === "payment"
                            ? "bg-emerald-100 text-emerald-600"
                            : category === "message"
                              ? "bg-brand-soft text-brand"
                              : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {category === "booking" && (
                        <svg
                          className="h-5 w-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                          />
                        </svg>
                      )}
                      {category === "payment" && (
                        <svg
                          className="h-5 w-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                      )}
                      {category === "message" && (
                        <svg
                          className="h-5 w-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M8 12h16M8 12l-5.5 5.5M8 12l-5.5-5.5"
                          />
                        </svg>
                      )}
                      {category === "other" && (
                        <svg
                          className="h-5 w-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                          />
                        </svg>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        {href ? (
                          <Link
                            href={href}
                            onClick={() => {
                              if (!notif.isRead) handleReadOne(notif.id);
                            }}
                            className={`truncate hover:underline ${
                              notif.isRead
                                ? "font-medium text-slate-700"
                                : "font-bold text-slate-900"
                            }`}
                          >
                            {notif.title}
                          </Link>
                        ) : (
                          <h4
                            className={`truncate ${
                              notif.isRead
                                ? "font-medium text-slate-700"
                                : "font-bold text-slate-900"
                            }`}
                          >
                            {notif.title}
                          </h4>
                        )}
                        <span className="whitespace-nowrap text-[11px] text-slate-400">
                          {notif.createdAt
                            ? new Date(notif.createdAt).toLocaleDateString()
                            : ""}
                        </span>
                      </div>
                      {contentText && (
                        <p
                          className={`mt-1 text-sm ${
                            notif.isRead ? "text-slate-500" : "text-slate-700"
                          }`}
                        >
                          {contentText}
                        </p>
                      )}
                    </div>

                    {!notif.isRead && (
                      <button
                        type="button"
                        onClick={() => handleReadOne(notif.id)}
                        disabled={readOneMutation.isPending}
                        className="flex h-6 w-6 flex-shrink-0 cursor-pointer items-center justify-center rounded-full bg-brand-soft text-brand transition hover:bg-brand hover:text-white"
                        aria-label="Mark as read"
                      >
                        <svg
                          className="h-3.5 w-3.5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <Button
            outline
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </Button>
          <span className="text-xs text-slate-500">
            Page {page} of {totalPages}
          </span>
          <Button
            outline
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
