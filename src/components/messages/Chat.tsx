"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, useTransition } from "react";
import { ArrowLeft, Loader2, SendHorizontal, ShieldCheck } from "lucide-react";
import type { ChatMessage, ChatUser } from "@/lib/messages";
import { t } from "@/i18n";
import { cn } from "@/lib/cn";
import { markReadAction, sendMessageAction } from "@/lib/message-actions";
import { createBrowserSupabase } from "@/lib/supabase/client";
import { Avatar } from "@/components/ui/Avatar";
import { RichText } from "@/components/info/RichText";

const M = t.messages;

function timeOf(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString("bs-BA", { hour: "2-digit", minute: "2-digit" });
}

function dayOf(iso: string) {
  const d = new Date(iso);
  return `${d.getDate()}. ${d.getMonth() + 1}. ${d.getFullYear()}.`;
}

interface Props {
  conversationId: number;
  me: string;
  other: ChatUser;
  listing: { slug: string; title: string } | null;
  initial: ChatMessage[];
  /** Dugme „Dogovorili smo posao" i slično (dolazi sa servera) */
  toolbar?: React.ReactNode;
}

/** Razgovor: poruke stižu u realnom vremenu (Supabase Realtime), slanje preko serverske akcije. */
export function Chat({ conversationId, me, other, listing, initial, toolbar }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>(initial);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const listRef = useRef<HTMLDivElement>(null);

  // Dodaj ili ažuriraj poruku (realtime i vlastito slanje mogu stići oboje)
  const upsert = (m: ChatMessage) =>
    setMessages((prev) => {
      const i = prev.findIndex((x) => x.id === m.id);
      if (i === -1) return [...prev, m].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      const copy = [...prev];
      copy[i] = m;
      return copy;
    });

  // Skrol samo unutar liste poruka (ne pomjera stranicu)
  useLayoutEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length]);

  // Označi pročitano pri otvaranju
  useEffect(() => {
    if (initial.some((m) => m.senderId !== me && !m.readAt)) void markReadAction(conversationId);
  }, [conversationId, initial, me]);

  // Realtime: nove poruke i oznake „pročitano"
  useEffect(() => {
    const supabase = createBrowserSupabase();
    const toMsg = (r: Record<string, unknown>): ChatMessage => ({
      id: r.id as number,
      senderId: r.sender_id as string,
      body: r.body as string,
      createdAt: r.created_at as string,
      readAt: (r.read_at as string | null) ?? null,
    });
    const channel = supabase
      .channel(`razgovor-${conversationId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `conversation_id=eq.${conversationId}` },
        (payload) => {
          const m = toMsg(payload.new);
          upsert(m);
          if (m.senderId !== me && document.visibilityState === "visible") void markReadAction(conversationId);
        },
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "messages", filter: `conversation_id=eq.${conversationId}` },
        (payload) => upsert(toMsg(payload.new)),
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [conversationId, me]);

  function send() {
    const body = text.trim();
    if (!body || pending) return;
    setError(null);
    startTransition(async () => {
      const res = await sendMessageAction(conversationId, body);
      if (res.error) return setError(res.error);
      if (res.message) upsert(res.message);
      setText("");
    });
  }

  const lastMine = [...messages].reverse().find((m) => m.senderId === me);

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Zaglavlje razgovora */}
      <div className="flex items-center gap-3 border-b border-border px-4 py-3">
        <Link href="/poruke" className="grid size-9 place-items-center rounded-full hover:bg-bg-soft lg:hidden" aria-label={M.backToList}>
          <ArrowLeft className="size-5" aria-hidden />
        </Link>
        <Link href={`/profil/${other.id}`} className="flex min-w-0 flex-1 items-center gap-3">
          <Avatar name={other.fullName} src={other.avatarUrl} size={40} />
          <div className="min-w-0">
            <p className="truncate font-semibold">{other.fullName}</p>
            {listing ? (
              <p className="truncate text-xs text-muted">
                {M.aboutListing}: {listing.title}
              </p>
            ) : (
              <p className="text-xs text-muted">{M.listingInactive}</p>
            )}
          </div>
        </Link>
        {listing && (
          <Link href={`/oglas/${listing.slug}`} className="hidden rounded-full border border-border px-3 py-1.5 text-xs font-semibold hover:border-primary hover:text-primary sm:block">
            {M.aboutListing}
          </Link>
        )}
      </div>

      {toolbar}

      {/* Poruke */}
      <div ref={listRef} className="min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain bg-bg px-4 py-5" aria-live="polite">
        <p className="mx-auto mb-4 flex max-w-md items-start gap-2 rounded-2xl bg-bg-soft p-3 text-xs text-muted">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
          <span>
            <RichText text={M.safety} />
          </span>
        </p>
        {messages.map((m, i) => {
          const mine = m.senderId === me;
          const newDay = i === 0 || dayOf(messages[i - 1].createdAt) !== dayOf(m.createdAt);
          return (
            <div key={m.id}>
              {newDay && <p className="my-3 text-center text-xs text-muted" suppressHydrationWarning>{dayOf(m.createdAt)}</p>}
              <div className={cn("flex", mine ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-[80%] rounded-[20px] px-4 py-2.5 text-[15px] leading-relaxed whitespace-pre-wrap break-words",
                    mine ? "rounded-br-md bg-primary text-on-primary" : "rounded-bl-md border border-border bg-surface",
                  )}
                >
                  {m.body}
                  <span className={cn("mt-1 block text-right text-[10px]", mine ? "text-on-dark-muted" : "text-muted")} suppressHydrationWarning>
                    {timeOf(m.createdAt)}
                  </span>
                </div>
              </div>
              {mine && m.id === lastMine?.id && m.readAt && <p className="mt-1 text-right text-[11px] text-muted">{M.read}</p>}
            </div>
          );
        })}
      </div>

      {/* Pisanje */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className="border-t border-border bg-surface p-3"
      >
        {error && (
          <p role="alert" className="mb-2 text-sm text-danger">
            {error}
          </p>
        )}
        <div className="flex items-end gap-2">
          <label htmlFor="poruka" className="sr-only">
            {M.placeholder}
          </label>
          <textarea
            id="poruka"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            rows={1}
            maxLength={4000}
            placeholder={M.placeholder}
            className="max-h-40 min-h-12 flex-1 resize-none rounded-[22px] border border-border bg-bg px-4 py-3 text-base outline-none field-sizing-content focus:border-primary focus:ring-4 focus:ring-primary/15 focus-visible:outline-none"
          />
          <button
            type="submit"
            disabled={pending || !text.trim()}
            aria-label={M.send}
            className="grid size-12 shrink-0 place-items-center rounded-full bg-primary text-on-primary transition-colors hover:bg-primary-hover disabled:opacity-50"
          >
            {pending ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <SendHorizontal className="size-5" aria-hidden />}
          </button>
        </div>
      </form>
    </div>
  );
}
