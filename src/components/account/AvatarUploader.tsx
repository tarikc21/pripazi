"use client";

import { useRef, useState } from "react";
import { Camera, Loader2, Trash2 } from "lucide-react";
import { t } from "@/i18n";
import { PROFILE_RULES } from "@/lib/profile-rules";
import { createBrowserSupabase } from "@/lib/supabase/client";
import { randomId } from "@/lib/random-id";
import { Avatar } from "@/components/ui/Avatar";

const P = t.profileEdit;

/** Kvadratni izrez iz sredine slike, 400×400 px, WebP (mali fajl, oštar na svim ekranima). */
async function squareWebp(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const sx = (bitmap.width - side) / 2;
  const sy = (bitmap.height - side) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 400;
  canvas.getContext("2d")!.drawImage(bitmap, sx, sy, side, side, 0, 0, 400, 400);
  bitmap.close();
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/webp", 0.85));
  if (!blob) throw new Error("toBlob");
  return blob;
}

interface Props {
  userId: string;
  name: string;
  value: string | null;
  onChange: (url: string | null) => void;
}

/** Upload profilne slike u bucket „avatari" (folder korisnika). Stara slika se briše tek pri snimanju profila. */
export function AvatarUploader({ userId, name, value, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pick(file: File) {
    setError(null);
    if (!(PROFILE_RULES.photoTypes as readonly string[]).includes(file.type)) return setError(P.photoBadType);
    if (file.size > PROFILE_RULES.photoMaxMB * 1024 * 1024) return setError(P.photoTooBig);
    setBusy(true);
    try {
      const blob = await squareWebp(file);
      const supabase = createBrowserSupabase();
      const path = `${userId}/${randomId()}.webp`;
      const { error: upErr } = await supabase.storage
        .from("avatari")
        .upload(path, blob, { contentType: "image/webp", cacheControl: "31536000" });
      if (upErr) throw upErr;
      onChange(supabase.storage.from("avatari").getPublicUrl(path).data.publicUrl);
    } catch {
      setError(P.photoFailed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <div className="relative w-fit">
        <Avatar name={name || "?"} src={value} size={96} className="text-2xl ring-4 ring-bg-soft" />
        {busy && (
          <span className="absolute inset-0 grid place-items-center rounded-full bg-text/40 text-surface">
            <Loader2 className="size-6 animate-spin" aria-hidden />
          </span>
        )}
      </div>
      <div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-surface px-4 text-sm font-semibold transition-colors hover:border-primary hover:text-primary disabled:opacity-60"
          >
            <Camera className="size-4" aria-hidden />
            {busy ? P.photoUploading : value ? P.photoChange : P.photoAdd}
          </button>
          {value && !busy && (
            <button
              type="button"
              onClick={() => onChange(null)}
              className="inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-muted transition-colors hover:text-danger"
            >
              <Trash2 className="size-4" aria-hidden />
              {P.photoRemove}
            </button>
          )}
        </div>
        <p className="mt-2 max-w-sm text-xs text-muted">{P.photoHint}</p>
        {error && (
          <p role="alert" className="mt-2 text-sm text-danger">
            {error}
          </p>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={PROFILE_RULES.photoTypes.join(",")}
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void pick(f);
          e.target.value = "";
        }}
      />
    </div>
  );
}
