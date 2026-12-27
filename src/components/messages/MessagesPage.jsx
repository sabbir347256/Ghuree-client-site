"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useGet, usePost } from "@/hooks/useApi";
import { endpoints } from "@/lib/endpoints";
import { useAuth } from "@/components/providers/AuthProvider";
import Button from "@/components/shared/Button";
import Status from "@/components/shared/Status";

function normalizeList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.items)) return payload.data.items;
  return [];
}

export default function MessagesPage() {
  const { user, isLoading: authLoading } = useAuth();
  const searchParams = useSearchParams();
  const initialConversationId = searchParams.get("conversation");

  const [role, setRole] = useState("guest");
  const [activeConversationId, setActiveConversationId] = useState(
    initialConversationId || null,
  );
  const bottomRef = useRef(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: { body: "" },
  });

  const {
    data: conversationsData,
    isLoading: conversationsLoading,
    error: conversationsError,
    refetch: refetchConversations,
  } = useGet(
    ["conversations", role],
    endpoints.conversations,
    { as: role },
    { refetchInterval: 8000 },
  );

  const { data: unreadData } = useGet(
    "conversations-unread",
    endpoints.conversationsUnread,
  );

  const conversations = useMemo(
    () => normalizeList(conversationsData),
    [conversationsData],
  );

  const unreadObj = unreadData?.data || unreadData || {};
  const guestUnread = Number(unreadObj?.guest || 0);
  const hostUnread = Number(unreadObj?.host || 0);
  const unreadCount = role === "guest" ? guestUnread : hostUnread;

  const { data: threadData } = useGet(
    activeConversationId ? ["conversation-thread", activeConversationId] : null,
    activeConversationId
      ? endpoints.conversationById(activeConversationId)
      : "",
  );

  const {
    data: messagesData,
    isLoading: messagesLoading,
    error: messagesError,
    refetch: refetchMessages,
  } = useGet(
    ["conversation-messages", activeConversationId],
    activeConversationId
      ? endpoints.conversationMessages(activeConversationId)
      : "",
    {},
    {
      enabled: Boolean(activeConversationId),
      refetchInterval: activeConversationId ? 4000 : false,
    },
  );

  const sendMessageMutation = usePost(
    activeConversationId
      ? endpoints.conversationMessages(activeConversationId)
      : "",
    [
      ["conversations", role],
      "conversations-unread",
      ["conversation-messages", activeConversationId],
    ],
  );

  const readMutation = usePost(
    activeConversationId
      ? endpoints.conversationRead(activeConversationId)
      : "",
    [["conversations", role], "conversations-unread"],
  );

  const messages = useMemo(() => normalizeList(messagesData), [messagesData]);
  const activeConversation =
    conversations.find((c) => c.id === activeConversationId) ||
    threadData?.data ||
    threadData ||
    null;

  useEffect(() => {
    if (initialConversationId) {
      setActiveConversationId(initialConversationId);
    }
  }, [initialConversationId]);

  useEffect(() => {
    if (activeConversationId) {
      readMutation.mutate({});
    }
  }, [activeConversationId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, activeConversationId]);

  const onSendMessage = (values) => {
    const body = String(values.body || "").trim();
    if (!body || !activeConversationId) return;

    sendMessageMutation.mutate(
      { body },
      {
        onSuccess: async () => {
          reset({ body: "" });
          await Promise.all([
            refetchMessages(),
            refetchConversations(),
            queryClient.invalidateQueries({
              queryKey: ["conversations-unread"],
            }),
          ]);
        },
      },
    );
  };

  if (authLoading) return <Status loading={true} />;

  if (!user) {
    return (
      <div className="mx-auto my-10 max-w-md rounded-3xl border border-brand-light bg-white p-8 text-center shadow-sm">
        <p className="text-slate-600">Please login to view messages.</p>
        <Button className="mt-4" asChild>
          <Link href="/login">Login</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-extrabold text-slate-900">Messages</h1>
          {unreadCount > 0 && (
            <span className="rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white">
              {unreadCount} unread
            </span>
          )}
        </div>

        <div className="inline-flex rounded-full border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => {
              setRole("guest");
              setActiveConversationId(null);
            }}
            className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              role === "guest"
                ? "bg-brand text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Guest {guestUnread > 0 ? `(${guestUnread})` : ""}
          </button>
          <button
            type="button"
            onClick={() => {
              setRole("host");
              setActiveConversationId(null);
            }}
            className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              role === "host"
                ? "bg-brand text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Host {hostUnread > 0 ? `(${hostUnread})` : ""}
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <aside className="overflow-y-auto lg:sticky lg:top-24 lg:h-[calc(100vh-10rem)]">
          <div className="rounded-3xl border border-brand-light bg-white shadow-sm">
            <div className="border-b border-slate-100 p-4">
              <h3 className="font-bold text-slate-900">Conversations</h3>
            </div>
            <Status
              loading={conversationsLoading}
              error={conversationsError}
              empty={!conversations.length}
              emptyText="No conversations yet."
            />
            {!conversationsLoading &&
              !conversationsError &&
              conversations.length > 0 && (
                <div className="divide-y divide-slate-100">
                  {conversations.map((conv) => {
                    const otherUser = conv.other;
                    const lastMessage = conv.lastMessage;
                    const isUnread = Number(conv.unread || 0) > 0;

                    return (
                      <button
                        key={conv.id}
                        type="button"
                        onClick={() => setActiveConversationId(conv.id)}
                        className={`block w-full cursor-pointer p-4 text-left transition-colors ${
                          activeConversationId === conv.id
                            ? "bg-brand-soft/50"
                            : "hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="relative flex-shrink-0">
                            {otherUser?.avatarUrl ? (
                              <img
                                src={otherUser.avatarUrl}
                                alt={otherUser.name || "User"}
                                className="h-12 w-12 rounded-full object-cover"
                              />
                            ) : (
                              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft text-sm font-bold text-brand">
                                {otherUser?.name?.charAt(0).toUpperCase() ||
                                  "U"}
                              </div>
                            )}
                            {isUnread && (
                              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-brand text-[10px] font-bold text-white">
                                {conv.unread > 9 ? "9+" : conv.unread}
                              </span>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <h4
                                className={`truncate text-sm ${
                                  isUnread
                                    ? "font-bold text-slate-900"
                                    : "font-medium text-slate-700"
                                }`}
                              >
                                {otherUser?.name || "User"}
                              </h4>
                              {lastMessage?.createdAt && (
                                <span className="whitespace-nowrap text-[11px] text-slate-400">
                                  {new Date(
                                    lastMessage.createdAt,
                                  ).toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </span>
                              )}
                            </div>

                            {conv.listing?.title && (
                              <p className="truncate text-[11px] text-slate-400">
                                {conv.listing.title}
                              </p>
                            )}

                            {lastMessage?.body && (
                              <p
                                className={`mt-1 truncate text-sm ${
                                  isUnread
                                    ? "font-medium text-slate-800"
                                    : "text-slate-500"
                                }`}
                              >
                                {lastMessage.fromMe ? "You: " : ""}
                                {lastMessage.body}
                              </p>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
          </div>
        </aside>

        <main className="flex h-[calc(100vh-10rem)] flex-col">
          {activeConversationId ? (
            <div className="flex flex-1 flex-col overflow-hidden rounded-3xl border border-brand-light bg-white shadow-sm">
              <div className="border-b border-slate-100 p-4">
                {activeConversation && (
                  <div className="flex items-center gap-3">
                    {activeConversation.other?.avatarUrl ? (
                      <img
                        src={activeConversation.other.avatarUrl}
                        alt={activeConversation.other.name || "User"}
                        className="h-10 w-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-soft text-sm font-bold text-brand">
                        {activeConversation.other?.name
                          ?.charAt(0)
                          .toUpperCase() || "U"}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="truncate font-bold text-slate-900">
                        {activeConversation.other?.name || "User"}
                      </h3>
                      {activeConversation.listing?.title && (
                        <p className="truncate text-xs text-slate-500">
                          About: {activeConversation.listing.title}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto p-4">
                {messagesLoading ? (
                  <Status loading={true} />
                ) : messagesError ? (
                  <Status error={messagesError} />
                ) : messages.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-slate-500">
                    <p>No messages yet</p>
                    <p className="text-sm">Start the conversation!</p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isOwn =
                      typeof msg.fromMe === "boolean"
                        ? msg.fromMe
                        : msg.senderId === user.id;

                    return (
                      <div
                        key={msg.id}
                        className={`flex ${
                          isOwn ? "justify-end" : "justify-start"
                        }`}
                      >
                        <div
                          className={`max-w-[75%] rounded-2xl px-4 py-2 ${
                            isOwn
                              ? "rounded-br-md bg-brand text-white"
                              : "rounded-bl-md bg-slate-100 text-slate-900"
                          }`}
                        >
                          <p className="whitespace-pre-wrap text-sm">
                            {msg.body}
                          </p>
                          <p
                            className={`mt-1 text-right text-[10px] ${
                              isOwn ? "text-brand-soft" : "text-slate-400"
                            }`}
                          >
                            {new Date(msg.createdAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={bottomRef} />
              </div>

              <form
                onSubmit={handleSubmit(onSendMessage)}
                className="border-t border-slate-100 p-4"
              >
                <div className="flex gap-2">
                  <input
                    {...register("body", {
                      required: "Message cannot be empty",
                    })}
                    type="text"
                    placeholder="Type a message..."
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                    disabled={sendMessageMutation.isPending}
                  />
                  <Button
                    type="submit"
                    disabled={sendMessageMutation.isPending}
                  >
                    {sendMessageMutation.isPending ? "Sending..." : "Send"}
                  </Button>
                </div>
                {errors.body && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.body.message}
                  </p>
                )}
                {sendMessageMutation.error && (
                  <p className="mt-1 text-xs text-red-600">
                    {sendMessageMutation.error?.response?.data?.message ||
                      "Failed to send message."}
                  </p>
                )}
              </form>
            </div>
          ) : (
            <div className="flex flex-1 items-center justify-center rounded-3xl border border-brand-light bg-white shadow-sm">
              <div className="p-8 text-center text-slate-500">
                <svg
                  className="mx-auto h-12 w-12 text-slate-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M8 12h16M8 12l-5.5 5.5M8 12l-5.5-5.5"
                  />
                </svg>
                <p className="mt-4 text-lg font-medium text-slate-700">
                  Select a conversation
                </p>
                <p className="mt-1 text-sm">
                  Choose a conversation from the list to start messaging
                </p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
