import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ShieldCheck } from "lucide-react";
import { t } from "@/i18n";
import { getCurrentUser } from "@/lib/auth";
import { getListingBySlug } from "@/lib/data";
import { createServerSupabase } from "@/lib/supabase/server";
import { Container } from "@/components/ui/Layout";
import { Avatar } from "@/components/ui/Avatar";
import { Rating, VerifiedBadge } from "@/components/ui/Badges";
import { ButtonLink } from "@/components/ui/Button";
import { PageSkeleton } from "@/components/ui/PageParts";
import { FirstMessageForm } from "@/components/messages/FirstMessageForm";
import { RichText } from "@/components/info/RichText";

export const metadata: Metadata = { title: t.messages.newTitle, robots: { index: false } };

async function NewMessage({ searchParams }: { searchParams: PageProps<"/poruke/novi">["searchParams"] }) {
  const sp = await searchParams;
  const slug = typeof sp.oglas === "string" ? sp.oglas : "";
  const user = await getCurrentUser();
  if (!user) redirect(`/prijava?next=${encodeURIComponent(`/poruke/novi?oglas=${slug}`)}`);

  const data = await getListingBySlug(slug);
  if (!data) notFound();
  const { listing, cover } = data;
  const owner = listing.author;

  if (owner.id === user.id) {
    return (
      <Container className="max-w-[640px] py-14 text-center">
        <p className="text-lg">{t.messages.ownListing}</p>
        <ButtonLink href="/racun/oglasi" className="mt-6">
          {t.messages.toMyListings}
        </ButtonLink>
      </Container>
    );
  }

  // Već postoji razgovor o ovom oglasu → otvori ga
  const supabase = await createServerSupabase();
  const { data: existing } = await supabase
    .from("conversations")
    .select("id")
    .eq("listing_id", listing.id)
    .or(`and(user_a.eq.${user.id},user_b.eq.${owner.id}),and(user_a.eq.${owner.id},user_b.eq.${user.id})`)
    .maybeSingle();
  if (existing) redirect(`/poruke/${existing.id}`);

  return (
    <div className="hero-bg min-h-[70svh]">
      <Container className="max-w-[720px] py-10 sm:py-14">
        <h1 className="text-3xl">{t.messages.newTitle}</h1>
        <div className="mt-6 overflow-hidden rounded-[28px] bg-surface shadow-card">
          <Link href={`/oglas/${listing.slug}`} className="flex gap-4 border-b border-border p-4 hover:bg-bg-soft sm:p-5">
            <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-bg-soft">
              <Image src={cover} alt="" fill sizes="80px" className="object-cover" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-muted">
                {t.messages.aboutListing} · {listing.category.name} · {listing.cityName}
              </p>
              <p className="mt-1 line-clamp-2 font-semibold">{listing.title}</p>
            </div>
          </Link>
          <div className="space-y-5 p-5 sm:p-7">
            <div className="flex items-center gap-3">
              <Avatar name={owner.fullName} src={owner.avatarUrl} size={44} />
              <div>
                <p className="font-semibold">{owner.fullName}</p>
                <div className="flex flex-wrap items-center gap-2">
                  <Rating value={owner.ratingAvg} count={owner.ratingCount} />
                  {owner.idVerified && <VerifiedBadge />}
                </div>
              </div>
            </div>
            <FirstMessageForm slug={listing.slug} ownerName={owner.fullName.split(" ")[0]} />
            <p className="flex items-start gap-2 rounded-2xl bg-bg-soft p-3 text-xs text-muted">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
              <span>
                <RichText text={t.messages.safety} />
              </span>
            </p>
          </div>
        </div>
      </Container>
    </div>
  );
}

export default function NewMessagePage({ searchParams }: PageProps<"/poruke/novi">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <NewMessage searchParams={searchParams} />
    </Suspense>
  );
}
