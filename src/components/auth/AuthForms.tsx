"use client";

import Link from "next/link";
import { useActionState, useState, type ReactNode } from "react";
import { AlertCircle, Eye, EyeOff, Globe2, Loader2, MailCheck, MapPin } from "lucide-react";
import { t } from "@/i18n";
import { cn } from "@/lib/cn";
import {
  requestPasswordResetAction,
  signInAction,
  signInWithGoogleAction,
  signUpAction,
  updatePasswordAction,
  type AuthState,
} from "@/lib/auth-actions";
import { Select } from "@/components/ui/Select";
import { ButtonLink } from "@/components/ui/Button";
import { RichText } from "@/components/info/RichText";

const F = t.auth.fields;

const inputCls =
  "h-12 w-full rounded-2xl border border-border bg-surface px-4 text-base text-text outline-none transition-colors placeholder:text-muted/70 hover:border-primary/40 focus:border-primary focus:ring-4 focus:ring-primary/15 focus-visible:outline-none";

function Field({ label, htmlFor, hint, children }: { label: string; htmlFor: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}

function PasswordInput({ id, autoComplete, name = "password" }: { id: string; autoComplete: string; name?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input id={id} name={name} type={show ? "text" : "password"} autoComplete={autoComplete} required minLength={8} className={cn(inputCls, "pr-12")} />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Sakrij lozinku" : "Prikaži lozinku"}
        className="absolute top-1/2 right-2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-bg-soft hover:text-text"
      >
        {show ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
      </button>
    </div>
  );
}

function ErrorBox({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="flex items-start gap-2 rounded-2xl border border-danger/30 bg-danger/5 p-3 text-sm text-danger">
      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
      {message}
    </p>
  );
}

function SubmitButton({ pending, children }: { pending: boolean; children: ReactNode }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 font-semibold text-on-primary transition-colors hover:bg-primary-hover disabled:opacity-70"
    >
      {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

/** Dugme „Nastavi s Google" (prikazuje se kad je Google uključen u Supabase-u). */
export function GoogleButton({ next }: { next: string }) {
  return (
    <form action={signInWithGoogleAction}>
      <input type="hidden" name="next" value={next} />
      <button
        type="submit"
        className="inline-flex h-12 w-full items-center justify-center gap-3 rounded-full border border-border bg-surface font-semibold transition-colors hover:border-primary/40 hover:bg-bg-soft"
      >
        <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
          <path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h5.9c-.3 1.4-1 2.5-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8z" />
          <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8C3.9 20.6 7.7 23 12 23z" />
          <path fill="#FBBC05" d="M5.8 14.2c-.2-.7-.4-1.4-.4-2.2s.1-1.5.4-2.2V7H2.1C1.4 8.5 1 10.2 1 12s.4 3.5 1.1 5l3.7-2.8z" />
          <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2C17.5 2.1 15 1 12 1 7.7 1 3.9 3.4 2.1 7l3.7 2.8c.9-2.6 3.3-4.4 6.2-4.4z" />
        </svg>
        {t.auth.google}
      </button>
    </form>
  );
}

export function Divider() {
  return (
    <div className="flex items-center gap-3 text-xs text-muted" aria-hidden>
      <span className="h-px flex-1 bg-border" />
      {t.auth.or}
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}

export function LoginForm({ next, initialError }: { next: string; initialError?: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(signInAction, { error: initialError });
  return (
    <form action={action} className="space-y-4" noValidate>
      <input type="hidden" name="next" value={next} />
      <ErrorBox message={state.error} />
      <Field label={F.email} htmlFor="email">
        <input id="email" name="email" type="email" autoComplete="email" required defaultValue={state.values?.email} placeholder={F.emailPlaceholder} className={inputCls} />
      </Field>
      <Field label={F.password} htmlFor="password">
        <PasswordInput id="password" autoComplete="current-password" />
      </Field>
      <p className="-mt-2 text-right">
        <Link href="/zaboravljena-lozinka" className="inline-flex min-h-10 items-center text-sm font-semibold text-primary hover:underline">
          {t.auth.login.forgot}
        </Link>
      </p>
      <SubmitButton pending={pending}>{t.auth.login.submit}</SubmitButton>
    </form>
  );
}

/** „Zaboravljena lozinka”: šalje link za novu lozinku na email. */
export function ForgotPasswordForm({ initialError }: { initialError?: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(requestPasswordResetAction, { error: initialError });
  const R = t.auth.forgot;

  if (state.sentTo) {
    return (
      <div className="text-center" role="status">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-verified-bg text-primary">
          <MailCheck className="size-7" aria-hidden />
        </span>
        <h2 className="mt-5 text-2xl">{R.sentTitle}</h2>
        <p className="mt-3 text-muted">{R.sentText(state.sentTo)}</p>
        <p className="mt-2 text-sm text-muted">{t.auth.checkEmail.hint}</p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4" noValidate>
      <ErrorBox message={state.error} />
      <Field label={F.email} htmlFor="email">
        <input id="email" name="email" type="email" autoComplete="email" required defaultValue={state.values?.email} placeholder={F.emailPlaceholder} className={inputCls} />
      </Field>
      <SubmitButton pending={pending}>{R.submit}</SubmitButton>
    </form>
  );
}

/** Nova lozinka (nakon linka iz emaila ili iz „Moj račun”). */
export function NewPasswordForm({ email }: { email: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(updatePasswordAction, {});
  const N = t.auth.newPassword;
  return (
    <form action={action} className="space-y-4" noValidate>
      {/* Da menadžer lozinki zna za koji račun pamti novu lozinku */}
      <input type="text" name="username" autoComplete="username" value={email} readOnly hidden />
      <ErrorBox message={state.error} />
      <Field label={N.password} htmlFor="password" hint={F.passwordHint}>
        <PasswordInput id="password" autoComplete="new-password" />
      </Field>
      <Field label={N.confirm} htmlFor="confirm">
        <PasswordInput id="confirm" name="confirm" autoComplete="new-password" />
      </Field>
      <SubmitButton pending={pending}>{N.submit}</SubmitButton>
    </form>
  );
}

export function RegisterForm({ next, cities, countries }: { next: string; cities: { value: string; label: string }[]; countries: { value: string; label: string }[] }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(signUpAction, {});
  const v = state.values;
  const [lives, setLives] = useState<"bih" | "abroad">((v?.lives as "bih" | "abroad") ?? "bih");

  if (state.sentTo) {
    const C = t.auth.checkEmail;
    return (
      <div className="text-center" role="status">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-verified-bg text-primary">
          <MailCheck className="size-7" aria-hidden />
        </span>
        <h2 className="mt-5 text-2xl">{C.title}</h2>
        <p className="mt-3 text-muted">{C.text(state.sentTo)}</p>
        <p className="mt-2 text-sm text-muted">{C.hint}</p>
        <ButtonLink href="/prijava" variant="secondary" className="mt-6">
          {C.back}
        </ButtonLink>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4" noValidate>
      <input type="hidden" name="next" value={next} />
      <input type="hidden" name="lives" value={lives} />
      <ErrorBox message={state.error} />

      <Field label={F.name} htmlFor="fullName">
        <input id="fullName" name="fullName" autoComplete="name" required maxLength={80} defaultValue={v?.fullName} placeholder={F.namePlaceholder} className={inputCls} />
      </Field>
      <Field label={F.email} htmlFor="email">
        <input id="email" name="email" type="email" autoComplete="email" required defaultValue={v?.email} placeholder={F.emailPlaceholder} className={inputCls} />
      </Field>
      <Field label={F.password} htmlFor="password" hint={F.passwordHint}>
        <PasswordInput id="password" autoComplete="new-password" />
      </Field>

      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold">{F.role}</legend>
        <div className="grid grid-cols-3 gap-2">
          {(["trazim", "nudim", "oboje"] as const).map((r) => (
            <label key={r} className="cursor-pointer">
              <input type="radio" name="role" value={r} defaultChecked={(v?.role ?? "trazim") === r} className="peer sr-only" />
              <span className="flex h-11 items-center justify-center rounded-full border border-border bg-surface px-2 text-center text-sm font-medium transition-colors peer-checked:border-primary peer-checked:bg-primary peer-checked:text-on-primary peer-focus-visible:ring-4 peer-focus-visible:ring-primary/20 hover:border-primary/40">
                {F.roles[r]}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold">{F.livesWhere}</legend>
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
              aria-pressed={lives === key}
              onClick={() => setLives(key)}
              className={cn(
                "flex h-11 items-center justify-center gap-2 rounded-full border text-sm font-medium transition-colors",
                lives === key ? "border-primary bg-primary text-on-primary" : "border-border bg-surface hover:border-primary/40",
              )}
            >
              {icon}
              {label}
            </button>
          ))}
        </div>
        {lives === "bih" ? (
          <Select
            name="city"
            label={F.city}
            icon={<MapPin className="size-4" />}
            allLabel={F.chooseCity}
            options={cities}
            defaultValue={v?.city ?? ""}
            searchable
            searchPlaceholder={t.search.findCity}
            noResults={t.search.noResults}
          />
        ) : (
          <Select
            name="country"
            label={F.country}
            icon={<Globe2 className="size-4" />}
            allLabel={F.chooseCountry}
            options={countries}
            defaultValue={v?.country ?? ""}
            searchable
            searchPlaceholder={F.chooseCountry}
            noResults={t.search.noResults}
          />
        )}
      </fieldset>

      <SubmitButton pending={pending}>{t.auth.register.submit}</SubmitButton>
      <p className="text-center text-xs text-muted">
        <RichText text={t.auth.register.terms} />
      </p>
    </form>
  );
}
