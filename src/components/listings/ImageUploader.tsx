"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ImagePlus, Loader2, Star, X } from "lucide-react";
import { t } from "@/i18n";
import { cn } from "@/lib/cn";
import { LISTING_RULES } from "@/lib/listing-rules";
import { createBrowserSupabase } from "@/lib/supabase/client";
import { randomId } from "@/lib/random-id";

const I = t.newListing.images;

/** Smanji sliku u browseru (max 1600 px, WebP), da upload i stranica budu brzi. */
async function shrink(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/webp", 0.82));
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file;
  }
}

interface Props {
  userId: string;
  images: string[];
  onChange: (images: string[]) => void;
}

/** Upload slika u Supabase Storage (bucket „oglasi", folder korisnika). Prva slika je naslovna. */
export function ImageUploader({ userId, images, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [drag, setDrag] = useState(false);
  const R = LISTING_RULES;

  async function add(files: FileList | File[]) {
    setError(null);
    const free = R.maxImages - images.length;
    if (free <= 0) return setError(I.limit);
    const list = Array.from(files).slice(0, free);
    for (const f of list) {
      if (!(R.imageTypes as readonly string[]).includes(f.type)) return setError(I.badType(f.name));
      if (f.size > R.maxImageMB * 1024 * 1024) return setError(I.tooBig(f.name));
    }
    const supabase = createBrowserSupabase();
    setBusy(list.length);
    const uploaded: string[] = [];
    for (const f of list) {
      const blob = await shrink(f);
      const ext = blob.type === "image/webp" ? "webp" : f.type.split("/")[1];
      const path = `${userId}/${randomId()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("oglasi").upload(path, blob, { contentType: blob.type, cacheControl: "31536000" });
      if (upErr) {
        setError(I.failed);
      } else {
        uploaded.push(supabase.storage.from("oglasi").getPublicUrl(path).data.publicUrl);
      }
      setBusy((n) => n - 1);
    }
    if (uploaded.length) onChange([...images, ...uploaded]);
  }

  const remove = (url: string) => onChange(images.filter((u) => u !== url));
  const makeCover = (url: string) => onChange([url, ...images.filter((u) => u !== url)]);

  return (
    <div>
      {images.length < R.maxImages && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            void add(e.dataTransfer.files);
          }}
          className={cn(
            "flex w-full flex-col items-center gap-2 rounded-[24px] border-2 border-dashed px-6 py-10 text-center transition-colors",
            drag ? "border-primary bg-bg-soft" : "border-border bg-surface hover:border-primary/50 hover:bg-bg-soft",
          )}
        >
          <span className="grid size-12 place-items-center rounded-full bg-bg-soft text-primary">
            {busy > 0 ? <Loader2 className="size-6 animate-spin" aria-hidden /> : <ImagePlus className="size-6" aria-hidden />}
          </span>
          <span className="font-semibold">{busy > 0 ? I.uploading : I.drop}</span>
          <span className="text-sm text-muted">{I.formats}</span>
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept={R.imageTypes.join(",")}
        multiple
        hidden
        onChange={(e) => {
          if (e.target.files) void add(e.target.files);
          e.target.value = "";
        }}
      />
      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      )}

      {images.length > 0 && (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {images.map((url, i) => (
            <li key={url} className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-bg-soft">
              <Image src={url} alt="" fill sizes="240px" className="object-cover" />
              {i === 0 ? (
                <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-[11px] font-semibold text-on-primary">
                  <Star className="size-3 fill-current" aria-hidden />
                  {I.cover}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => makeCover(url)}
                  className="absolute bottom-2 left-2 rounded-full bg-surface/95 px-2.5 py-1 text-[11px] font-semibold shadow-card hover:text-primary"
                >
                  {I.makeCover}
                </button>
              )}
              <button
                type="button"
                onClick={() => remove(url)}
                aria-label={I.remove}
                className="absolute top-2 right-2 grid size-8 place-items-center rounded-full bg-surface/95 shadow-card hover:text-danger"
              >
                <X className="size-4" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
