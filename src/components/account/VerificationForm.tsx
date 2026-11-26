"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { AlertCircle, ImagePlus, Loader2, Lock, Send } from "lucide-react";
import { t } from "@/i18n";
import { createBrowserSupabase } from "@/lib/supabase/client";
import { randomId } from "@/lib/random-id";
import { submitVerificationAction } from "@/lib/verification-actions";

const V = t.verification;
const MAX_SIDE = 1600;
const RAW_MAX_MB = 20;

type Kind = "id" | "selfie";
const KINDS: Kind[] = ["id", "selfie"];

/**
 * Smanji sliku (najduža strana 1600 px, dovoljno za čitanje dokumenta) i spremi kao WebP.
 * Nova slika nema EXIF podataka, pa ni GPS lokacije s mobitela.
 */
async function scaledWebp(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/webp", 0.85));
  if (!blob) throw new Error("toBlob");
  return blob;
}

function Picker({
  step,
  title,
  text,
  preview,
  disabled,
  onPick,
}: {
  step: number;
  title: string;
  text: string;
  preview?: string;
  disabled: boolean;
  onPick: (file: File) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div className="flex flex-col rounded-card bg-surface p-5 shadow-card sm:p-6">
      <div className="flex items-start gap-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-on-primary">
          {step}
        </span>
        <div>
          <h2 className="text-base font-semibold">{title}</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
        </div>
      </div>
      <button
        type="button"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
        aria-label={`${title}: ${preview ? V.fields.change : V.fields.choose}`}
        className="mt-4 grid aspect-[4/3] w-full place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-border bg-bg-soft text-muted transition-colors hover:border-primary hover:text-primary disabled:opacity-60"
      >
        {preview ? (
          // Lokalni pregled (blob:), ne ide preko next/image
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="" className="size-full object-cover" />
        ) : (
          <span className="flex flex-col items-center gap-2 text-sm font-semibold">
            <ImagePlus className="size-7" aria-hidden />
            {V.fields.choose}
          </span>
        )}
      </button>
      {preview && (
        <button
          type="button"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          className="mt-2 inline-flex min-h-10 items-center self-start text-sm font-semibold text-primary hover:underline"
        >
          {V.fields.change}
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onPick(f);
          e.target.value = "";
        }}
      />
    </div>
  );
}

/** Slanje slike dokumenta i selfija za bedž „Provjeren” (PLAN.md 7.1). */
export function VerificationForm({ userId }: { userId: string }) {
  const [files, setFiles] = useState<Partial<Record<Kind, File>>>({});
  const [previews, setPreviews] = useState<Partial<Record<Kind, string>>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [, startTransition] = useTransition();
  // Privremene adrese pregleda (blob:) oslobađaju se kad se slika zamijeni ili forma nestane
  const urls = useRef<Partial<Record<Kind, string>>>({});

  useEffect(() => {
    const map = urls.current;
    return () => Object.values(map).forEach((u) => u && URL.revokeObjectURL(u));
  }, []);

  function pick(kind: Kind, file: File) {
    setError(null);
    if (!file.type.startsWith("image/")) return setError(V.errors.notImage);
    if (file.size > RAW_MAX_MB * 1024 * 1024) return setError(V.errors.tooBig);
    const old = urls.current[kind];
    if (old) URL.revokeObjectURL(old);
    const url = URL.createObjectURL(file);
    urls.current[kind] = url;
    setFiles((f) => ({ ...f, [kind]: file }));
    setPreviews((p) => ({ ...p, [kind]: url }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!files.id || !files.selfie) return setError(V.errors.bothRequired);

    setBusy(true);
    const supabase = createBrowserSupabase();
    const uploaded: string[] = [];
    try {
      for (const kind of KINDS) {
        const blob = await scaledWebp(files[kind]!);
        const path = `${userId}/${randomId()}.webp`;
        const { error: upErr } = await supabase.storage.from("verifikacija").upload(path, blob, { contentType: "image/webp" });
        if (upErr) throw upErr;
        uploaded.push(path);
      }
    } catch {
      if (uploaded.length > 0) await supabase.storage.from("verifikacija").remove(uploaded);
      setBusy(false);
      return setError(V.errors.upload);
    }

    startTransition(async () => {
      const res = await submitVerificationAction(uploaded[0], uploaded[1]);
      if (res.error) {
        // Zahtjev nije zapisan: slike ne smiju ostati u storage-u
        await supabase.storage.from("verifikacija").remove(uploaded);
        setError(res.error);
      }
      setBusy(false);
    });
  }

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        {KINDS.map((kind, i) => (
          <Picker
            key={kind}
            step={i + 1}
            title={V.steps[i].title}
            text={V.steps[i].text}
            preview={previews[kind]}
            disabled={busy}
            onPick={(f) => pick(kind, f)}
          />
        ))}
      </div>

      <div className="rounded-card border border-border bg-surface p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-base font-semibold">
          <Lock className="size-4 text-primary" aria-hidden />
          {V.privacyTitle}
        </h2>
        <ul className="mt-3 space-y-2 text-sm text-muted">
          {V.privacy.map((p) => (
            <li key={p} className="flex gap-2.5">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
              {p}
            </li>
          ))}
        </ul>
      </div>

      {error && (
        <p role="alert" className="flex items-start gap-2 rounded-2xl border border-danger/30 bg-danger/5 p-3 text-sm text-danger">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-7 font-semibold text-on-primary transition-colors hover:bg-primary-hover disabled:opacity-70 sm:w-auto"
      >
        {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Send className="size-4" aria-hidden />}
        {busy ? V.sending : V.submit}
      </button>
    </form>
  );
}
