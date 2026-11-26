"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { AlertCircle, Check, Info, Loader2, X } from "lucide-react";
import { t } from "@/i18n";
import type { PendingVerification } from "@/lib/admin";
import { reviewVerificationAction } from "@/lib/admin-actions";
import { formatDate } from "@/lib/format";
import { Avatar } from "@/components/ui/Avatar";

const V = t.admin.verification;

/** Jedan zahtjev za verifikaciju: slike, napomena i Odobri / Odbij. */
export function ReviewCard({ request, location }: { request: PendingVerification; location: string }) {
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [acting, setActing] = useState<"approve" | "reject" | null>(null);
  const [pending, startTransition] = useTransition();
  const { person } = request;

  function act(approve: boolean) {
    setError(null);
    if (!approve && !note.trim()) return setError(V.errors.noteRequired);
    setActing(approve ? "approve" : "reject");
    startTransition(async () => {
      const res = await reviewVerificationAction(request.id, approve, note);
      if (res.error) {
        setError(res.error);
        setActing(null);
      }
    });
  }

  const images = [
    { label: V.idPhoto, url: request.idImageUrl },
    { label: V.selfie, url: request.selfieUrl },
  ];

  return (
    <li className="rounded-card bg-surface p-5 shadow-card sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={`/profil/${person.id}`} target="_blank" className="flex items-center gap-3 hover:text-primary">
          <Avatar name={person.fullName} src={person.avatarUrl} size={44} />
          <span>
            <span className="block font-semibold">{person.fullName}</span>
            <span className="block text-sm text-muted">
              {location}
              {person.createdAt && ` · ${V.memberSince(formatDate(person.createdAt))}`}
            </span>
          </span>
        </Link>
        <span className="text-sm text-muted">{V.sent(formatDate(request.createdAt))}</span>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {images.map(({ label, url }) => (
          <figure key={label}>
            <figcaption className="mb-2 text-sm font-semibold">{label}</figcaption>
            {url ? (
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                title={V.openFull}
                className="block overflow-hidden rounded-2xl border border-border bg-bg-soft"
              >
                {/* Privatna slika s potpisanim linkom: ne ide kroz next/image (ne smije u keš slika) */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt={`${label}: ${person.fullName}`} referrerPolicy="no-referrer" className="aspect-[4/3] w-full object-contain" />
              </a>
            ) : (
              <p className="grid aspect-[4/3] place-items-center rounded-2xl border border-dashed border-border bg-bg-soft px-4 text-center text-sm text-muted">
                {V.imageMissing}
              </p>
            )}
          </figure>
        ))}
      </div>

      <p className="mt-4 flex gap-2 rounded-2xl bg-bg-soft p-3 text-sm leading-relaxed">
        <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
        {V.check}
      </p>

      <label htmlFor={`napomena-${request.id}`} className="mt-4 mb-1.5 block text-sm font-semibold">
        {V.note}
      </label>
      <textarea
        id={`napomena-${request.id}`}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        rows={2}
        maxLength={500}
        placeholder={V.notePlaceholder}
        className="w-full resize-y rounded-2xl border border-border bg-surface px-4 py-3 text-sm leading-relaxed outline-none placeholder:text-muted/70 focus:border-primary focus:ring-4 focus:ring-primary/15 focus-visible:outline-none"
      />

      {error && (
        <p role="alert" className="mt-3 flex items-center gap-1.5 text-sm text-danger">
          <AlertCircle className="size-4 shrink-0" aria-hidden />
          {error}
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => act(true)}
          disabled={pending}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover disabled:opacity-60"
        >
          {pending && acting === "approve" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Check className="size-4" aria-hidden />}
          {V.approve}
        </button>
        <button
          type="button"
          onClick={() => act(false)}
          disabled={pending}
          className="inline-flex h-11 items-center gap-2 rounded-full border border-danger/40 bg-surface px-6 text-sm font-semibold text-danger transition-colors hover:bg-danger/5 disabled:opacity-60"
        >
          {pending && acting === "reject" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <X className="size-4" aria-hidden />}
          {V.reject}
        </button>
      </div>
    </li>
  );
}
