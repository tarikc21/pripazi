import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ChevronLeft, MessageSquareReply, Star } from "lucide-react";
import { t } from "@/i18n";
import { getCurrentUser } from "@/lib/auth";
import { getMyReviews, type MyReview } from "@/lib/reviews";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";
import { Container } from "@/components/ui/Layout";
import { Avatar } from "@/components/ui/Avatar";
import { PageSkeleton } from "@/components/ui/PageParts";
import { ReplyForm } from "@/components/account/ReplyForm";

export const metadata: Metadata = { title: t.myReviews.metaTitle, robots: { index: false } };

const M = t.myReviews;

function Stars({ value }: { value: number }) {
  return (
    <span className="inline-flex gap-0.5" role="img" aria-label={`${value} od 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={cn("size-4", i <= value ? "fill-star text-star" : "text-border")} aria-hidden />
      ))}
    </span>
  );
}

function ReviewItem({ r, kind }: { r: MyReview; kind: "received" | "given" }) {
  return (
    <li className="rounded-card bg-surface p-5 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={`/profil/${r.person.id}`} className="flex items-center gap-3 hover:text-primary">
          <Avatar name={r.person.fullName} src={r.person.avatarUrl} size={40} />
          <span>
            <span className="block text-xs text-muted">{kind === "received" ? M.from : M.to}</span>
            <span className="font-semibold">{r.person.fullName}</span>
          </span>
        </Link>
        <span className="flex items-center gap-3 text-sm text-muted">
          <Stars value={r.rating} />
          {formatDate(r.createdAt)}
        </span>
      </div>
      {r.listing && (
        <Link href={`/oglas/${r.listing.slug}`} className="mt-3 inline-block text-xs text-muted hover:text-primary">
          {r.listing.title}
        </Link>
      )}
      <p className="mt-3 leading-relaxed">{r.text}</p>
      {r.replyText ? (
        <div className="mt-4 rounded-2xl bg-bg-soft p-4 text-sm">
          <p className="flex items-center gap-1.5 font-semibold text-primary">
            <MessageSquareReply className="size-4" aria-hidden />
            {kind === "received" ? M.yourReply : M.theirReply}
          </p>
          <p className="mt-1 leading-relaxed">{r.replyText}</p>
        </div>
      ) : (
        kind === "received" && <ReplyForm reviewId={r.id} />
      )}
    </li>
  );
}

async function MyReviews() {
  const user = await getCurrentUser();
  if (!user) redirect("/prijava?next=/racun/recenzije");
  const { received, given } = await getMyReviews(user.id);

  return (
    <Container className="max-w-[860px] py-8 sm:py-12">
      <Link href="/racun" className="inline-flex min-h-11 items-center gap-1 text-sm text-muted hover:text-primary">
        <ChevronLeft className="size-4" aria-hidden />
        {t.account.title}
      </Link>
      <h1 className="mt-2 text-3xl sm:text-4xl">{M.title}</h1>

      <section className="mt-8" aria-labelledby="dobijene">
        <h2 id="dobijene" className="mb-4 text-xl">
          {M.received} <span className="text-muted tabular-nums">({received.length})</span>
        </h2>
        {received.length ? (
          <ul className="space-y-4">
            {received.map((r) => (
              <ReviewItem key={r.id} r={r} kind="received" />
            ))}
          </ul>
        ) : (
          <p className="rounded-card border border-dashed border-border bg-surface p-6 text-muted">{M.emptyReceived}</p>
        )}
      </section>

      <section className="mt-12" aria-labelledby="date">
        <h2 id="date" className="mb-4 text-xl">
          {M.given} <span className="text-muted tabular-nums">({given.length})</span>
        </h2>
        {given.length ? (
          <ul className="space-y-4">
            {given.map((r) => (
              <ReviewItem key={r.id} r={r} kind="given" />
            ))}
          </ul>
        ) : (
          <p className="rounded-card border border-dashed border-border bg-surface p-6 text-muted">{M.emptyGiven}</p>
        )}
      </section>
    </Container>
  );
}

export default function MyReviewsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <MyReviews />
    </Suspense>
  );
}
