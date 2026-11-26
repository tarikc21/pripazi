"use client";

import { useState, useTransition, type ReactNode } from "react";
import { AlertCircle, Check, Globe2, Loader2, MapPin } from "lucide-react";
import { t } from "@/i18n";
import { cn } from "@/lib/cn";
import { LANGUAGES, PROFILE_RULES, validateProfile, type ProfileField, type ProfileInput } from "@/lib/profile-rules";
import { saveProfileAction } from "@/lib/profile-actions";
import { Select } from "@/components/ui/Select";
import { AvatarUploader } from "./AvatarUploader";

const P = t.profileEdit;
const F = t.auth.fields;

const inputCls =
  "w-full rounded-2xl border border-border bg-surface px-4 text-base text-text outline-none transition-colors placeholder:text-muted/70 hover:border-primary/40 focus:border-primary focus:ring-4 focus:ring-primary/15 focus-visible:outline-none";

function Field({ label, htmlFor, hint, error, aside, children }: { label: string; htmlFor?: string; hint?: string; error?: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        {htmlFor ? (
          <label htmlFor={htmlFor} className="text-sm font-semibold">
            {label}
          </label>
        ) : (
          <span className="text-sm font-semibold">{label}</span>
        )}
        {aside}
      </div>
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
      {error && (
        <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-sm text-danger">
          <AlertCircle className="size-4 shrink-0" aria-hidden />
          {error}
        </p>
      )}
    </div>
  );
}

interface Props {
  userId: string;
  initial: ProfileInput;
  cities: { value: string; label: string }[];
  countries: { value: string; label: string }[];
  /** Kuda nakon snimanja (npr. nakon prve Google prijave); inače „Moj račun” */
  next?: string;
}

/** Uređivanje vlastitog profila (PLAN.md 5.7). */
export function ProfileForm({ userId, initial, cities, countries, next }: Props) {
  const [v, setV] = useState<ProfileInput>(initial);
  const [errors, setErrors] = useState<Partial<Record<ProfileField, string>>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const ctx = { cities: cities.map((c) => c.value), countries: countries.map((c) => c.value) };

  const set = <K extends keyof ProfileInput>(k: K, val: ProfileInput[K]) => {
    setV((p) => ({ ...p, [k]: val }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  function toggleLanguage(l: string) {
    set("languages", v.languages.includes(l) ? v.languages.filter((x) => x !== l) : [...v.languages, l]);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);
    const errs = validateProfile(v, ctx);
    if (Object.keys(errs).length) {
      setErrors(errs);
      document.getElementById(`polje-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    startTransition(async () => {
      const res = await saveProfileAction(v, next);
      if (res?.fieldErrors) setErrors(res.fieldErrors);
      if (res?.error) setServerError(res.error);
    });
  }

  const bioKind = v.role === "trazim" ? "trazim" : "nudim";

  return (
    <form onSubmit={submit} className="space-y-8" noValidate>
      <Field label={P.photo} error={errors.avatarUrl}>
        <AvatarUploader userId={userId} name={v.fullName} value={v.avatarUrl} onChange={(url) => set("avatarUrl", url)} />
      </Field>

      <Field label={P.name} htmlFor="polje-fullName" error={errors.fullName}>
        <input
          id="polje-fullName"
          value={v.fullName}
          maxLength={PROFILE_RULES.nameMax}
          autoComplete="name"
          onChange={(e) => set("fullName", e.target.value)}
          placeholder={P.namePlaceholder}
          className={cn(inputCls, "h-12")}
        />
      </Field>

      <Field
        label={P.bio}
        htmlFor="polje-bio"
        error={errors.bio}
        aside={<span className="text-xs text-muted tabular-nums">{P.chars(v.bio.length, PROFILE_RULES.bioMax)}</span>}
      >
        <textarea
          id="polje-bio"
          value={v.bio}
          maxLength={PROFILE_RULES.bioMax}
          rows={6}
          onChange={(e) => set("bio", e.target.value)}
          placeholder={P.bioPlaceholder[bioKind]}
          className={cn(inputCls, "resize-y py-3 leading-relaxed")}
        />
      </Field>

      <Field label={P.languages} hint={P.languagesHint} error={errors.languages}>
        <div id="polje-languages" tabIndex={-1} className="flex flex-wrap gap-2 outline-none">
          {LANGUAGES.map((l) => {
            const on = v.languages.includes(l);
            return (
              <button
                key={l}
                type="button"
                aria-pressed={on}
                onClick={() => toggleLanguage(l)}
                className={cn(
                  "inline-flex h-11 items-center gap-1.5 rounded-full border px-4 text-sm font-medium capitalize transition-colors",
                  on ? "border-primary bg-primary text-on-primary" : "border-border bg-surface hover:border-primary/40",
                )}
              >
                {on && <Check className="size-4" aria-hidden />}
                {l}
              </button>
            );
          })}
        </div>
      </Field>

      <Field label={P.role} error={errors.role}>
        <div id="polje-role" tabIndex={-1} className="grid grid-cols-3 gap-2 outline-none" role="group" aria-label={P.role}>
          {(["trazim", "nudim", "oboje"] as const).map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={v.role === r}
              onClick={() => set("role", r)}
              className={cn(
                "flex h-11 items-center justify-center rounded-full border px-2 text-center text-sm font-medium transition-colors",
                v.role === r ? "border-primary bg-primary text-on-primary" : "border-border bg-surface hover:border-primary/40",
              )}
            >
              {F.roles[r]}
            </button>
          ))}
        </div>
      </Field>

      <Field label={P.livesWhere} error={v.lives === "bih" ? errors.city : errors.country}>
        <div className="mb-2 grid grid-cols-2 gap-2">
          {(
            [
              ["bih", F.inBih, <MapPin key="i" className="size-4" aria-hidden />],
              ["abroad", F.abroad, <Globe2 key="i" className="size-4" aria-hidden />],
            ] as const
          ).map(([key, label, icon]) => (
            <button
              key={key}
              type="button"
              aria-pressed={v.lives === key}
              onClick={() => set("lives", key)}
              className={cn(
                "flex h-11 items-center justify-center gap-2 rounded-full border text-sm font-medium transition-colors",
                v.lives === key ? "border-primary bg-primary text-on-primary" : "border-border bg-surface hover:border-primary/40",
              )}
            >
              {icon}
              {label}
            </button>
          ))}
        </div>
        <div id={v.lives === "bih" ? "polje-city" : "polje-country"} tabIndex={-1} className="outline-none">
          {v.lives === "bih" ? (
            <Select
              label={F.city}
              icon={<MapPin className="size-4" />}
              allLabel={F.chooseCity}
              value={v.city}
              onValueChange={(val) => set("city", val)}
              options={cities}
              searchable
              searchPlaceholder={t.search.findCity}
              noResults={t.search.noResults}
            />
          ) : (
            <Select
              label={F.country}
              icon={<Globe2 className="size-4" />}
              allLabel={F.chooseCountry}
              value={v.country}
              onValueChange={(val) => set("country", val)}
              options={countries}
              searchable
              searchPlaceholder={F.chooseCountry}
              noResults={t.search.noResults}
            />
          )}
        </div>
      </Field>

      <Field label={P.phone} htmlFor="polje-phone" hint={P.phoneHint} error={errors.phone}>
        <input
          id="polje-phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={v.phone}
          maxLength={20}
          onChange={(e) => set("phone", e.target.value)}
          placeholder={P.phonePlaceholder}
          className={cn(inputCls, "h-12 max-w-xs")}
        />
      </Field>

      {serverError && (
        <p role="alert" className="flex items-start gap-2 rounded-2xl border border-danger/30 bg-danger/5 p-3 text-sm text-danger">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          {serverError}
        </p>
      )}

      <div className="border-t border-border pt-6">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-7 font-semibold text-on-primary transition-colors hover:bg-primary-hover disabled:opacity-70"
        >
          {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Check className="size-4" aria-hidden />}
          {pending ? P.saving : P.save}
        </button>
      </div>
    </form>
  );
}
