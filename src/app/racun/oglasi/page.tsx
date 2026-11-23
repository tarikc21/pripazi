import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ChevronLeft, Eye, Pause, Pencil, Play, Plus, Trash2 } from "lucide-react";
import { t } from "@/i18n";
import { getCurrentUser } from "@/lib/auth";
import { setListingStatusAction } from "@/lib/listing-actions";
import { createServerSupabase } from "@/lib/supabase/server";
import { categories } from "@/lib/data/categories";
import { cityName } from "@/lib/data/cities";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";
import { Container } from "@/components/ui/Layout";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState, PageSkeleton } from "@/components/ui/PageParts";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { Flash } from "@/components/ui/Flash";

export const metadata: Metadata = {
  title: t.myListings.title,
  robots: { index: false },
};

const M = t.myListings;
const actionBtn =
  "inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 text-sm font-semibold transition-colors hover:border-primary hover:text-primary";

async function MyListings() {
  const user = await getCurrentUser();
  if (!user) redirect("/prijava?next=/racun/oglasi");

  const supabase = await createServerSupabase();
  const { data: rows } = await supabase
    .from("listings")
    .select("id, slug, title, type, status, city, category_id, images, created_at")
    .eq("user_id", user.id)
    .neq("status", "obrisan")
    .order("created_at", { ascending: false });
  const listings = rows ?? [];

  return (
    <Container className="max-w-[960px] py-10">
      <Link href="/racun" className="inline-flex items-center gap-1 text-sm text-muted hover:text-primary">
        <ChevronLeft className="size-4" aria-hidden />
        {t.account.title}
      </Link>
      <div className="mt-3 mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl sm:text-4xl">{M.title}</h1>
        <ButtonLink href="/oglas/novi" icon={<Plus className="size-4" />}>
          {t.account.postListing}
        </ButtonLink>
      </div>

      <Suspense fallback={null}>
        <Flash
          param="poruka"
          messages={{ sacuvano: M.saved, obrisano: M.deleted, pauzirano: M.paused, aktivirano: M.activated }}
        />
      </Suspense>

      {listings.length === 0 ? (
        <EmptyState title={M.empty} text={M.emptyText} cta={t.account.postListing} href="/oglas/novi" />
      ) : (
        <ul className="space-y-4">
          {listings.map((l) => {
            const cat = categories.find((c) => c.id === l.category_id);
            const paused = l.status === "pauziran";
            return (
              <li
                key={l.id}
                className={cn(
                  "flex flex-col gap-4 rounded-[24px] border border-border bg-surface p-4 sm:flex-row sm:items-center sm:p-5",
                  paused && "opacity-80",
                )}
              >
                <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-2xl bg-bg-soft sm:w-32">
                  {l.images[0] ? (
                    <Image src={l.images[0]} alt="" fill sizes="128px" className="object-cover" />
                  ) : (
                    <span className="grid h-full place-items-center text-primary">
                      {cat && <CategoryIcon name={cat.icon} className="size-7" />}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-1 font-semibold",
                        paused ? "bg-bg-soft text-muted" : "bg-verified-bg text-verified",
                      )}
                    >
                      {M.status[l.status as keyof typeof M.status]}
                    </span>
                    <span className="text-muted">
                      {l.type === "nudim" ? t.listing.offering : t.listing.seeking} · {cat?.name} · {cityName(l.city)} ·{" "}
                      {formatDate(l.created_at)}
                    </span>
                  </div>
                  <h2 className="mt-2 truncate text-lg">{l.title}</h2>
                  {paused && <p className="mt-1 text-xs text-muted">{M.pausedNote}</p>}
                </div>
                <div className="flex flex-wrap gap-2">
                  {!paused && (
                    <Link href={`/oglas/${l.slug}`} className={actionBtn}>
                      <Eye className="size-4" aria-hidden />
                      {M.view}
                    </Link>
                  )}
                  <Link href={`/oglas/${l.slug}/uredi`} className={actionBtn}>
                    <Pencil className="size-4" aria-hidden />
                    {M.edit}
                  </Link>
                  <form action={setListingStatusAction}>
                    <input type="hidden" name="id" value={l.id} />
                    <input type="hidden" name="status" value={paused ? "aktivan" : "pauziran"} />
                    <button type="submit" className={actionBtn}>
                      {paused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
                      {paused ? M.activate : M.pause}
                    </button>
                  </form>
                  <form action={setListingStatusAction}>
                    <input type="hidden" name="id" value={l.id} />
                    <input type="hidden" name="status" value="obrisan" />
                    <ConfirmButton message={M.confirmDelete} className={cn(actionBtn, "hover:border-danger hover:text-danger")}>
                      <Trash2 className="size-4" aria-hidden />
                      {M.delete}
                    </ConfirmButton>
                  </form>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Container>
  );
}

export default function MyListingsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <MyListings />
    </Suspense>
  );
}
