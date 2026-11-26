"use client";

import Link from "next/link";
import { useActionState, useState, type ReactNode } from "react";
import { AlertCircle, CheckCircle2, Flag, Loader2, Send } from "lucide-react";
import { t } from "@/i18n";
import { cn } from "@/lib/cn";
import { CONTACT_RULES, CONTACT_TOPICS, type ContactTopic } from "@/lib/contact-rules";
import { sendContactAction, type ContactState } from "@/lib/contact-actions";
import { Select } from "@/components/ui/Select";
import { RichText } from "./RichText";

const C = t.info.contact;
const F = C.fields;

const inputCls =
  "w-full rounded-2xl border bg-surface px-4 text-base text-text outline-none transition-colors placeholder:text-muted/70 hover:border-primary/40 focus:border-primary focus:ring-4 focus:ring-primary/15 focus-visible:outline-none";

const topicOptions = CONTACT_TOPICS.map((value) => ({ value, label: C.topics[value] }));

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 flex items-center gap-1.5 text-sm text-danger">
      <AlertCircle className="size-4 shrink-0" aria-hidden />
      {message}
    </p>
  );
}

function Field({
  id,
  label,
  hint,
  error,
  aside,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold">
          {label}
        </label>
        {aside}
      </div>
      {children}
      {error ? <FieldError id={`${id}-greska`} message={error} /> : hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}

function Sent({ email, onAgain }: { email: string; onAgain: () => void }) {
  return (
    <div role="status" className="flex flex-col items-center py-8 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-verified-bg text-primary">
        <CheckCircle2 className="size-7" aria-hidden />
      </span>
      <h3 ref={(el) => el?.focus()} tabIndex={-1} className="mt-4 text-xl outline-none">
        {C.sent.title}
      </h3>
      <p className="mt-2 max-w-sm text-muted">
        {C.sent.text} <strong className="font-semibold break-all text-text">{email}</strong>
      </p>
      <button
        type="button"
        onClick={onAgain}
        className="mt-6 inline-flex h-11 items-center rounded-full border border-border bg-surface px-5 text-sm font-semibold transition-colors hover:border-primary hover:text-primary"
      >
        {C.sent.again}
      </button>
    </div>
  );
}

function Form({ defaultTopic, page, onAgain }: { defaultTopic?: ContactTopic; page?: string | null; onAgain: () => void }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContactAction, {});
  const v = state.values;
  const fe = state.fieldErrors ?? {};
  const [count, setCount] = useState(0);

  if (state.sentTo) return <Sent email={state.sentTo} onAgain={onAgain} />;

  const invalid = (field: keyof typeof fe, id: string) =>
    fe[field] ? { "aria-invalid": true, "aria-describedby": `${id}-greska` } : {};

  return (
    <form action={action} className="space-y-5" noValidate>
      {page && <input type="hidden" name="page" value={page} />}
      {/* Zamka za botove (ljudi je ne vide) */}
      <div aria-hidden className="absolute -left-[10000px] size-px overflow-hidden">
        <label htmlFor="kontakt-web">Web stranica</label>
        <input id="kontakt-web" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {state.error && (
        <p role="alert" className="flex items-start gap-2 rounded-2xl border border-danger/30 bg-danger/5 p-3 text-sm text-danger">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          {state.error}
        </p>
      )}

      {page && (
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl bg-bg-soft px-4 py-3 text-sm">
          <Flag className="size-4 shrink-0 text-danger" aria-hidden />
          {C.reportedPage}
          <Link href={page} className="font-semibold break-all text-primary hover:underline">
            {page}
          </Link>
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="kontakt-ime" label={F.name} error={fe.name}>
          <input
            id="kontakt-ime"
            name="name"
            autoComplete="name"
            required
            maxLength={CONTACT_RULES.nameMax}
            defaultValue={v?.name}
            placeholder={F.namePlaceholder}
            className={cn(inputCls, "h-12", fe.name ? "border-danger" : "border-border")}
            {...invalid("name", "kontakt-ime")}
          />
        </Field>
        <Field id="kontakt-email" label={F.email} hint={F.emailHint} error={fe.email}>
          <input
            id="kontakt-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={CONTACT_RULES.emailMax}
            defaultValue={v?.email}
            placeholder={F.emailPlaceholder}
            className={cn(inputCls, "h-12", fe.email ? "border-danger" : "border-border")}
            {...invalid("email", "kontakt-email")}
          />
        </Field>
      </div>

      <div>
        <p className="mb-1.5 text-sm font-semibold" aria-hidden>
          {F.topic}
        </p>
        <Select
          name="topic"
          label={F.topic}
          allLabel={F.topicPlaceholder}
          options={topicOptions}
          defaultValue={v?.topic ?? defaultTopic ?? ""}
        />
        <FieldError id="kontakt-tema-greska" message={fe.topic} />
      </div>

      <Field
        id="kontakt-poruka"
        label={F.message}
        error={fe.message}
        aside={<span className="text-xs text-muted tabular-nums">{F.chars(count, CONTACT_RULES.messageMax)}</span>}
      >
        <textarea
          id="kontakt-poruka"
          name="message"
          rows={6}
          required
          maxLength={CONTACT_RULES.messageMax}
          defaultValue={v?.message}
          onChange={(e) => setCount(e.target.value.length)}
          placeholder={F.messagePlaceholder}
          className={cn(inputCls, "resize-y py-3 leading-relaxed", fe.message ? "border-danger" : "border-border")}
          {...invalid("message", "kontakt-poruka")}
        />
      </Field>

      <p className="text-xs leading-relaxed text-muted">
        <RichText text={C.privacyNote} />
      </p>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-7 font-semibold text-on-primary transition-colors hover:bg-primary-hover disabled:opacity-70 sm:w-auto"
      >
        {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Send className="size-4" aria-hidden />}
        {C.submit}
      </button>
    </form>
  );
}

/** Kontakt forma. Tema i stranica (npr. iz dugmeta „Prijavi”) mogu doći iz adrese. */
export function ContactForm({ defaultTopic, page }: { defaultTopic?: ContactTopic; page?: string | null }) {
  const [round, setRound] = useState(0);
  return (
    <Form
      key={round}
      defaultTopic={round === 0 ? defaultTopic : undefined}
      page={round === 0 ? page : null}
      onAgain={() => setRound((r) => r + 1)}
    />
  );
}
