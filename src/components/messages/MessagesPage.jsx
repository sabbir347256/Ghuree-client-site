"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useGet, usePost } from "@/hooks/useApi";
import { endpoints } from "@/lib/endpoints";
import { useAuth } from "@/components/providers/AuthProvider";
import Button from "@/components/shared/Button";
import Status from "@/components/shared/Status";
import Link from "next/link";

export default function MessagesPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [activeConversationId, setActiveConversationId] = useState(null);
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { content: "" },
  });

  const { data: conversationsData, isLoading: conversationsLoading, error: conversationsError } = useGet(
    "conversations",
    endpoints.conversations
  );
  const { data: unreadData } = useGet("conversations-unread", endpoints.conversationsUnread);

  const conversations = conversationsData?.data?.conversations || conversationsData?.data || conversationsData?.conversations || [];
  const unreadCount = unreadData?.data?.unreadCount || unreadData?.data || 0;

  const { data: messagesData, isLoading: messagesLoading, error: messagesError } = useGet(
    activeConversationId ? ["conversation", activeConversationId] : null,
    activeConversationId ? endpoints.conversationById(activeConversationId) : ""
  );

  const sendMessageMutation = usePost(endpoints.conversationMessages(activeConversationId), ["conversations"]);
  const readMutation = usePost(endpoints.conversationRead(activeConversationId), ["conversations", "conversations-unread"]);

  const onSendMessage = (values) => {
    sendMessageMutation.mutate({ content: values.content }, { onSuccess: () => handleSubmit(() => {})() });
  };

  if (authLoading) return <Status loading={true} />;

  if (!user) {
    return (
      <div className="mx-auto my-10 max-w-md rounded-3xl border border-brand-light bg-white p-8 shadow-sm text-center">
        <p className="text-slate-600">Please login to view messages.</p>
        <Button className="mt-4" asChild>
          <a href="/login">Login</a>
        </Button>
      </div>
    );
  }

  const messages = messagesData?.data?.messages || messagesData?.data || messagesData?.messages || [];
  const conversation = conversations.find(c => c.id === activeConversationId);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-slate-900">Messages</h1>
        {unreadCount > 0 && (
          <span className="rounded-full bg-brand px-3 py-1 text-sm font-semibold text-white">
            {unreadCount} unread
          </span>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <aside className="lg:sticky lg:top-24 lg:h-[calc(100vh-8rem)] overflow-y-auto">
          <div className="rounded-3xl border border-brand-light bg-white shadow-sm">
            <div className="border-b border-slate-100 p-4">
              <h3 className="font-bold text-slate-900">Conversations</h3>
            </div>
            <Status loading={conversationsLoading} error={conversationsError} empty={!conversations.length} emptyText="No conversations yet." />
            {!conversationsLoading && !conversationsError && conversations.length > 0 && (
              <div className="divide-y divide-slate-100">
                {conversations.map((conv) => {
                  const otherUser = conv.participants?.find(p => p.id !== user.id) || conv.otherUser || conv.user;
                  const lastMessage = conv.lastMessage || conv.messages?.[conv.messages?.length - 1];
                  const isUnread = conv.unreadCount > 0;

                  return (
                    <Link
                      key={conv.id}
                      href={`/messages?conversation=${conv.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        setActiveConversationId(conv.id);
                      }}
                      className={`block p-4 transition-colors ${
                        activeConversationId === conv.id ? "bg-brand-soft/50" : "hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="relative flex-shrink-0">
                          {otherUser?.avatarUrl ? (
                            <img src={otherUser.avatarUrl} alt={otherUser.firstName} className="h-12 w-12 rounded-full object-cover" />
                          ) : (
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft text-sm font-bold text-brand">
                              {otherUser?.firstName?.charAt(0).toUpperCase() || "U"}
                            </div>
                          )}
                          {isUnread && (
                            <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-brand text-[10px] font-bold text-white flex items-center justify-center">
                              {conv.unreadCount > 9 ? "9+" : conv.unreadCount}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between">
                            <h4 className={`truncate font-medium ${isUnread ? "font-bold text-slate-900" : "text-slate-700"}`}>
                              {otherUser?.firstName} {otherUser?.lastName}
                            </h4>
                            {lastMessage?.createdAt && (
                              <span className="text-[11px] text-slate-400 whitespace-nowrap">
                                {new Date(lastMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            )}
                          </div>
                          {lastMessage && (
                            <p className={`mt-1 truncate text-sm ${isUnread ? "font-medium text-slate-700" : "text-slate-500"}`}>
                              {lastMessage.content}
                            </p>
                          )}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </aside>

        <main className="flex-1 flex flex-col">
          {activeConversationId ? (
            <div className="flex-1 flex flex-col rounded-3xl border border-brand-light bg-white shadow-sm overflow-hidden">
              <div className="border-b border-slate-100 p-4">
                {conversation && (
                  <Link href={`/profile/${conversation.otherUser?.id || ""}`} className="flex items-center gap-3">
                    <div className="relative">
                      {conversation.otherUser?.avatarUrl ? (
                        <img src={conversation.otherUser.avatarUrl} alt={conversation.otherUser.firstName} className="h-10 w-10 rounded-full object-cover" />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-soft text-sm font-bold text-brand">
                          {conversation.otherUser?.firstName?.charAt(0).toUpperCase() || "U"}
                        </div>
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">
                        {conversation.otherUser?.firstName} {conversation.otherUser?.lastName}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {conversation.listing?.title && `About: ${conversation.listing.title}`}
                      </p>
                    </div>
                  </Link>
                )}
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4" style={{ scrollBehavior: 'smooth' }}>
                {messagesLoading ? (
                  <Status loading={true} />
                ) : messagesError ? (
                  <Status error={messagesError} />
                ) : messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-slate-500">
                    <p>No messages yet</p>
                    <p className="text-sm">Start the conversation!</p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isOwn = msg.senderId === user.id;
                    return (
                      <div
                        key={msg.id}
                        className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                            isOwn
                              ? "bg-brand text-white rounded-br-md"
                              : "bg-slate-100 text-slate-900 rounded-bl-md"
                          }`}
                        >
                          <p className="text-sm">{msg.content}</p>
                          <p className={`mt-1 text-[10px] ${isOwn ? "text-brand-soft" : "text-slate-400"} text-right`}>
                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <form onSubmit={handleSubmit(onSendMessage)} className="border-t border-slate-100 p-4">
                <div className="flex gap-2">
                  <input
                    {...register("content", { required: "Message cannot be empty" })}
                    type="text"
                    placeholder="Type a message..."
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                    disabled={sendMessageMutation.isPending}
                  />
                  <Button type="submit" disabled={sendMessageMutation.isPending}>
                    {sendMessageMutation.isPending ? "Sending..." : "Send"}
                  </Button>
                </div>
                {errors.content && <p className="mt-1 text-xs text-red-600">{errors.content.message}</p>}
              </form>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center rounded-3xl border border-brand-light bg-white shadow-sm">
              <div className="text-center text-slate-500 p-8">
                <svg className="mx-auto h-12 w-12 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h16M8 12l-5.5 5.5M8 12l-5.5-5.5" />
                </svg>
                <p className="mt-4 text-lg font-medium text-slate-700">Select a conversation</p>
                <p className="mt-1 text-sm">Choose a conversation from the list to start messaging</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}