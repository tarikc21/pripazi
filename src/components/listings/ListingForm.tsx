"use client";

import Image from "next/image";
import { useMemo, useRef, useState, useTransition, type ReactNode } from "react";
import { AlertCircle, ArrowLeft, ArrowRight, CalendarClock, Check, HandHeart, Lightbulb, Loader2, MapPin, Search, Wallet } from "lucide-react";
import type { Category, City, Currency, Frequency } from "@/lib/types";
import { t } from "@/i18n";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/format";
import { FREQUENCIES } from "@/lib/filter-options";
import { LISTING_RULES, validateListing, type ListingField, type ListingInput } from "@/lib/listing-rules";
import { saveListingAction } from "@/lib/listing-actions";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { Select } from "@/components/ui/Select";
import { Pill } from "@/components/ui/Badges";
import { ImageUploader } from "./ImageUploader";

const N = t.newListing;

const STEPS: { key: keyof typeof N.steps; fields: ListingField[] }[] = [
  { key: "type", fields: ["type"] },
  { key: "category", fields: ["categorySlug"] },
  { key: "text", fields: ["title", "description"] },
  { key: "city", fields: ["city"] },
  { key: "price", fields: ["frequency", "price"] },
  { key: "images", fields: ["images"] },
  { key: "preview", fields: [] },
];

const inputCls =
  "w-full rounded-2xl border border-border bg-surface px-4 text-base text-text outline-none transition-colors placeholder:text-muted/70 hover:border-primary/40 focus:border-primary focus:ring-4 focus:ring-primary/15 focus-visible:outline-none";

function Choice({ selected, onClick, children, className }: { selected: boolean; onClick: () => void; children: ReactNode; className?: string }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "relative rounded-[20px] border-2 bg-surface p-5 text-left transition-all hover:border-primary/50",
        selected ? "border-primary shadow-card" : "border-border",
        className,
      )}
    >
      {selected && (
        <span className="absolute top-3 right-3 grid size-6 place-items-center rounded-full bg-primary text-on-primary" aria-hidden>
          <Check className="size-3.5" />
        </span>
      )}
      {children}
    </button>
  );
}

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null;
  return (
    <p role="alert" className="mt-2 flex items-center gap-1.5 text-sm text-danger">
      <AlertCircle className="size-4 shrink-0" aria-hidden />
      {msg}
    </p>
  );
}

interface Props {
  userId: string;
  categories: Category[];
  cities: City[];
  initial: ListingInput;
  /** Postojeći oglas (uređivanje) */
  listingId?: number;
}

/** Forma za oglas u 7 koraka (PLAN.md 5.8). Isti oblik za objavu i uređivanje. */
export function ListingForm({ userId, categories, cities, initial, listingId }: Props) {
  const editing = listingId !== undefined;
  // Pri uređivanju preskačemo izbor vrste (oglas ostaje tražim/nudim)
  const steps = editing ? STEPS.filter((s) => s.key !== "type") : STEPS;
  const [v, setV] = useState<ListingInput>(initial);
  const [step, setStep] = useState(editing ? 0 : initial.type ? 1 : 0);
  const [errors, setErrors] = useState<Partial<Record<ListingField, string>>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const topRef = useRef<HTMLDivElement>(null);
  const ctx = useMemo(() => ({ categories: categories.map((c) => c.slug), cities: cities.map((c) => c.slug) }), [categories, cities]);

  const current = steps[step];
  const set = <K extends keyof ListingInput>(k: K, val: ListingInput[K]) => {
    setV((p) => ({ ...p, [k]: val }));
    setErrors({});
  };
  const kind = (v.type || "trazim") as "trazim" | "nudim";

  function go(to: number) {
    setStep(to);
    setServerError(null);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function next() {
    const e = validateListing(v, ctx, current.fields);
    if (Object.keys(e).length) return setErrors(e);
    go(step + 1);
  }

  function submit() {
    const e = validateListing(v, ctx);
    if (Object.keys(e).length) {
      setErrors(e);
      const firstBad = steps.findIndex((s) => s.fields.some((f) => e[f]));
      if (firstBad >= 0) go(firstBad);
      return;
    }
    startTransition(async () => {
      const res = await saveListingAction(v, listingId);
      if (res?.fieldErrors) {
        setErrors(res.fieldErrors);
        const firstBad = steps.findIndex((s) => s.fields.some((f) => res.fieldErrors![f]));
        if (firstBad >= 0) go(firstBad);
      }
      if (res?.error) setServerError(res.error);
    });
  }

  const category = categories.find((c) => c.slug === v.categorySlug);
  const cityName = cities.find((c) => c.slug === v.city)?.name ?? "";
  const price = formatPrice(v.priceMin, v.priceMax, v.currency) ?? t.listing.priceByAgreement;
  const R = LISTING_RULES;

  return (
    <div ref={topRef} className="scroll-mt-28">
      {/* Napredak */}
      <div className="mb-8">
        <p className="text-sm font-semibold text-primary">{N.stepOf(step + 1, steps.length)}</p>
        <div className="mt-2 flex gap-1.5" aria-hidden>
          {steps.map((s, i) => (
            <span key={s.key} className={cn("h-1.5 flex-1 rounded-full transition-colors", i <= step ? "bg-primary" : "bg-border")} />
          ))}
        </div>
        <h2 className="mt-6 text-2xl sm:text-3xl">{N.steps[current.key].title}</h2>
        <p className="mt-1 text-muted">{N.steps[current.key].text}</p>
      </div>

      {/* 1. Vrsta */}
      {current.key === "type" && (
        <div className="grid gap-3 sm:grid-cols-2">
          {(["trazim", "nudim"] as const).map((k) => (
            <Choice key={k} selected={v.type === k} onClick={() => set("type", k)}>
              <span className="grid size-12 place-items-center rounded-full bg-bg-soft text-primary">
                {k === "trazim" ? <Search className="size-6" aria-hidden /> : <HandHeart className="size-6" aria-hidden />}
              </span>
              <span className="mt-4 block text-lg font-bold">{N.types[k].title}</span>
              <span className="mt-1 block text-sm text-muted">{N.types[k].text}</span>
            </Choice>
          ))}
          <div className="sm:col-span-2">
            <FieldError msg={errors.type} />
          </div>
        </div>
      )}

      {/* 2. Kategorija */}
      {current.key === "category" && (
        <div className="grid gap-3 sm:grid-cols-2">
          {categories.map((c) => (
            <Choice key={c.slug} selected={v.categorySlug === c.slug} onClick={() => set("categorySlug", c.slug)}>
              <span className="grid size-11 place-items-center rounded-full bg-bg-soft text-primary">
                <CategoryIcon name={c.icon} className="size-5" />
              </span>
              <span className="mt-3 block font-bold">{c.name}</span>
              <span className="mt-1 block text-sm text-muted">{c.description}</span>
            </Choice>
          ))}
          <div className="sm:col-span-2">
            <FieldError msg={errors.categorySlug} />
          </div>
        </div>
      )}

      {/* 3. Naslov i opis */}
      {current.key === "text" && (
        <div className="grid gap-6 lg:grid-cols-[1fr_260px]">
          <div className="space-y-5">
            <div>
              <div className="mb-1.5 flex justify-between text-sm">
                <label htmlFor="title" className="font-semibold">
                  {N.fields.title}
                </label>
                <span className="text-muted tabular-nums">{N.fields.chars(v.title.length, R.titleMax)}</span>
              </div>
              <input
                id="title"
                value={v.title}
                maxLength={R.titleMax}
                onChange={(e) => set("title", e.target.value)}
                placeholder={N.fields.titlePlaceholder[kind]}
                className={cn(inputCls, "h-12")}
              />
              <FieldError msg={errors.title} />
            </div>
            <div>
              <div className="mb-1.5 flex justify-between text-sm">
                <label htmlFor="description" className="font-semibold">
                  {N.fields.description}
                </label>
                <span className="text-muted tabular-nums">{N.fields.chars(v.description.length, R.descMax)}</span>
              </div>
              <textarea
                id="description"
                value={v.description}
                maxLength={R.descMax}
                rows={8}
                onChange={(e) => set("description", e.target.value)}
                placeholder={N.fields.descriptionPlaceholder[kind]}
                className={cn(inputCls, "resize-y py-3 leading-relaxed")}
              />
              <FieldError msg={errors.description} />
            </div>
          </div>
          <aside className="h-fit rounded-[20px] bg-bg-soft p-5 text-sm">
            <p className="flex items-center gap-2 font-semibold text-primary">
              <Lightbulb className="size-4" aria-hidden />
              Savjeti
            </p>
            <ul className="mt-3 space-y-2 text-muted">
              {N.tips[kind].map((tip) => (
                <li key={tip} className="flex gap-2">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
                  {tip}
                </li>
              ))}
            </ul>
          </aside>
        </div>
      )}

      {/* 4. Grad */}
      {current.key === "city" && (
        <div className="max-w-md">
          <Select
            label={N.fields.city}
            icon={<MapPin className="size-4" />}
            allLabel={t.auth.fields.chooseCity}
            value={v.city}
            onValueChange={(val) => set("city", val)}
            options={cities.map((c) => ({ value: c.slug, label: c.name }))}
            searchable
            searchPlaceholder={t.search.findCity}
            noResults={t.search.noResults}
          />
          <FieldError msg={errors.city} />
        </div>
      )}

      {/* 5. Učestalost i cijena */}
      {current.key === "price" && (
        <div className="space-y-7">
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">{N.fields.frequency}</legend>
            <div className="flex flex-wrap gap-2">
              {FREQUENCIES.map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={v.frequency === f}
                  onClick={() => set("frequency", f as Frequency)}
                  className={cn(
                    "h-11 rounded-full border px-5 text-sm font-medium transition-colors",
                    v.frequency === f ? "border-primary bg-primary text-on-primary" : "border-border bg-surface hover:border-primary/40",
                  )}
                >
                  {t.listing.frequency[f]}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-2 text-sm font-semibold">{N.fields.priceLabel[kind]}</legend>
            <label className="mb-3 inline-flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={v.priceMin === null && v.priceMax === null}
                onChange={(e) => {
                  if (e.target.checked) setV((p) => ({ ...p, priceMin: null, priceMax: null }));
                  else setV((p) => ({ ...p, priceMin: 0 }));
                  setErrors({});
                }}
                className="size-4 accent-[var(--primary)]"
              />
              {N.fields.byAgreement}
            </label>
            {!(v.priceMin === null && v.priceMax === null) && (
              <div className="grid max-w-lg grid-cols-[1fr_1fr_auto] items-end gap-3">
                {(["priceMin", "priceMax"] as const).map((k) => (
                  <div key={k}>
                    <label htmlFor={k} className="mb-1.5 block text-xs font-semibold text-muted">
                      {k === "priceMin" ? N.fields.from : N.fields.to}
                    </label>
                    <input
                      id={k}
                      type="number"
                      inputMode="numeric"
                      min={0}
                      max={R.priceMax}
                      value={v[k] ?? ""}
                      onChange={(e) => set(k, e.target.value === "" ? null : Number(e.target.value))}
                      className={cn(inputCls, "h-12")}
                    />
                  </div>
                ))}
                <div role="group" aria-label={N.fields.currency} className="flex h-12 rounded-full border border-border bg-surface p-1">
                  {(["KM", "EUR"] as Currency[]).map((c) => (
                    <button
                      key={c}
                      type="button"
                      aria-pressed={v.currency === c}
                      onClick={() => set("currency", c)}
                      className={cn("rounded-full px-3 text-sm font-semibold", v.currency === c ? "bg-primary text-on-primary" : "text-muted")}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <FieldError msg={errors.price} />
          </fieldset>
        </div>
      )}

      {/* 6. Slike */}
      {current.key === "images" && (
        <div>
          <ImageUploader userId={userId} images={v.images} onChange={(imgs) => set("images", imgs)} />
          <p className="mt-4 text-sm text-muted">{N.images.optional}</p>
          <FieldError msg={errors.images} />
        </div>
      )}

      {/* 7. Pregled */}
      {current.key === "preview" && (
        <div className="overflow-hidden rounded-[24px] border border-border bg-surface shadow-card">
          {v.images[0] && (
            <div className="relative aspect-[16/9] bg-bg-soft">
              <Image src={v.images[0]} alt="" fill sizes="(min-width: 768px) 720px, 100vw" className="object-cover" />
            </div>
          )}
          <div className="p-5 sm:p-7">
            <div className="flex flex-wrap gap-2">
              {category && (
                <Pill>
                  <CategoryIcon name={category.icon} className="size-3.5 text-primary" />
                  {category.name}
                </Pill>
              )}
              <Pill>{v.type === "nudim" ? t.listing.offering : t.listing.seeking}</Pill>
            </div>
            <h3 className="mt-3 text-2xl">{v.title}</h3>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
              <li className="flex items-center gap-1.5">
                <MapPin className="size-4" aria-hidden />
                {cityName}
              </li>
              <li className="flex items-center gap-1.5">
                <CalendarClock className="size-4" aria-hidden />
                {t.listing.frequency[v.frequency]}
              </li>
              <li className="flex items-center gap-1.5 font-semibold text-text">
                <Wallet className="size-4 text-muted" aria-hidden />
                {price}
              </li>
            </ul>
            <p className="mt-5 leading-relaxed whitespace-pre-line">{v.description}</p>
            {v.images.length > 1 && (
              <ul className="mt-5 flex gap-2 overflow-x-auto">
                {v.images.slice(1).map((u) => (
                  <li key={u} className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-bg-soft">
                    <Image src={u} alt="" fill sizes="96px" className="object-cover" />
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-6 rounded-2xl bg-bg-soft p-3 text-sm text-muted">{N.previewNote}</p>
          </div>
        </div>
      )}

      {serverError && (
        <p role="alert" className="mt-6 flex items-start gap-2 rounded-2xl border border-danger/30 bg-danger/5 p-3 text-sm text-danger">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          {serverError}
        </p>
      )}

      {/* Navigacija */}
      <div className="mt-10 flex items-center justify-between gap-3 border-t border-border pt-6">
        {step > 0 ? (
          <button
            type="button"
            onClick={() => go(step - 1)}
            className="inline-flex h-12 items-center gap-2 rounded-full border border-border bg-surface px-5 font-semibold hover:border-primary hover:text-primary"
          >
            <ArrowLeft className="size-4" aria-hidden />
            {N.back}
          </button>
        ) : (
          <span />
        )}
        {current.key === "preview" ? (
          <button
            type="button"
            onClick={submit}
            disabled={pending}
            className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-7 font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-70"
          >
            {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Check className="size-4" aria-hidden />}
            {editing ? N.save : N.publish}
          </button>
        ) : (
          <button
            type="button"
            onClick={next}
            className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-7 font-semibold text-on-primary hover:bg-primary-hover"
          >
            {N.next}
            <ArrowRight className="size-4" aria-hidden />
          </button>
        )}
      </div>
    </div>
  );
}
