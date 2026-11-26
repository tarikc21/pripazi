import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import {
  BadgeCheck,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  KeyRound,
  LogOut,
  MessageCircle,
  Pencil,
  Plus,
  ShieldCheck,
  Sparkles,
  Star,
  UserRound,
} from "lucide-react";
import { t } from "@/i18n";
import { getCurrentUser, getOwnProfile } from "@/lib/auth";
import { isAdmin } from "@/lib/admin";
import { signOutAction } from "@/lib/auth-actions";
import { cityName } from "@/lib/data/cities";
import { countryNames } from "@/lib/format";
import { Container } from "@/components/ui/Layout";
import { Avatar } from "@/components/ui/Avatar";
import { ButtonLink } from "@/components/ui/Button";
import { PageSkeleton } from "@/components/ui/PageParts";
import { Flash } from "@/components/ui/Flash";

export const metadata: Metadata = {
  title: t.account.title,
  robots: { index: false },
};

const A = t.account;

async function Account({ searchParams }: { searchParams: PageProps<"/racun">["searchParams"] }) {
  const user = await getCurrentUser();
  if (!user) redirect("/prijava?next=/racun");
  const sp = await searchParams;
  const justConfirmed = sp.potvrdjeno === "1";
  const [own, admin] = await Promise.all([getOwnProfile(user.id), isAdmin()]);
  const incomplete = !own?.avatarUrl || !own?.bio.trim();
  const location = user.country === "BA" ? cityName(user.city) || countryNames.BA : countryNames[user.country] ?? user.country;

  const links = [
    { href: "/racun/profil", label: A.editProfile, Icon: Pencil, soon: false },
    { href: "/racun/oglasi", label: A.myListings, Icon: ClipboardList, soon: false },
    { href: "/poruke", label: A.messages, Icon: MessageCircle, soon: false },
    { href: "/racun/verifikacija", label: A.verification, Icon: BadgeCheck, soon: false },
    { href: "/racun/recenzije", label: A.reviews, Icon: Star, soon: false },
    { href: `/profil/${user.id}`, label: A.profile, Icon: UserRound, soon: false },
    { href: "/nova-lozinka", label: A.changePassword, Icon: KeyRound, soon: false },
    ...(admin ? [{ href: "/admin", label: t.admin.open, Icon: ShieldCheck, soon: false }] : []),
  ];

  return (
    <>
      <div className="hero-bg border-b border-border">
        <Container className="pt-8 pb-10">
          <Suspense fallback={null}>
            <Flash param="poruka" messages={{ profil: A.profileSaved, lozinka: A.passwordSaved }} />
          </Suspense>
          {justConfirmed && (
            <p role="status" className="mb-6 flex items-center gap-2 rounded-2xl bg-verified-bg p-4 text-sm font-semibold text-verified">
              <CheckCircle2 className="size-5" aria-hidden />
              {t.auth.confirmed}
            </p>
          )}
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <Avatar name={user.fullName} src={user.avatarUrl} size={72} className="text-xl ring-4 ring-surface" />
              <div>
                <p className="text-sm text-muted">{A.title}</p>
                <h1 className="text-3xl">{A.hello(user.fullName)}</h1>
              </div>
            </div>
            <ButtonLink href="/oglas/novi" icon={<Plus className="size-4" />}>
              {A.postListing}
            </ButtonLink>
          </div>
        </Container>
      </div>

      <Container className="grid gap-6 py-10 lg:grid-cols-[1fr_360px]">
        <ul className="divide-y divide-border overflow-hidden rounded-[24px] border border-border bg-surface">
          {links.map(({ href, label, Icon, soon }) => (
            <li key={href}>
              {soon ? (
                <span className="flex items-center gap-4 px-5 py-4 text-muted">
                  <Icon className="size-5" aria-hidden />
                  <span className="flex-1">{label}</span>
                  <span className="rounded-full bg-bg-soft px-2.5 py-1 text-xs font-semibold">{A.soon}</span>
                </span>
              ) : (
                <Link href={href} className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-bg-soft">
                  <Icon className="size-5 text-primary" aria-hidden />
                  <span className="flex-1 font-medium">{label}</span>
                  <ChevronRight className="size-4 text-muted" aria-hidden />
                </Link>
              )}
            </li>
          ))}
        </ul>

        <aside className="space-y-4">
          {incomplete && (
            <div className="rounded-card bg-primary-deep p-5 text-on-dark">
              <p className="flex items-center gap-2 font-semibold">
                <Sparkles className="size-5 text-accent" aria-hidden />
                {A.completeTitle}
              </p>
              <p className="mt-2 text-sm text-on-dark-muted">{A.completeText}</p>
              <Link
                href="/racun/profil"
                className="mt-4 inline-flex h-11 items-center rounded-full bg-surface px-5 text-sm font-semibold text-text transition-colors hover:bg-bg-soft"
              >
                {A.completeCta}
              </Link>
            </div>
          )}
          <dl className="space-y-3 rounded-[24px] border border-border bg-surface p-5 text-sm">
            <div>
              <dt className="text-muted">{A.email}</dt>
              <dd className="font-medium break-all">{user.email}</dd>
            </div>
            <div>
              <dt className="text-muted">{A.role}</dt>
              <dd className="font-medium">{t.auth.fields.roles[user.role]}</dd>
            </div>
            <div>
              <dt className="text-muted">{A.location}</dt>
              <dd className="font-medium">{location}</dd>
            </div>
          </dl>
          <form action={signOutAction}>
            <button
              type="submit"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-border bg-surface text-sm font-semibold transition-colors hover:border-danger hover:text-danger"
            >
              <LogOut className="size-4" aria-hidden />
              {A.logout}
            </button>
          </form>
        </aside>
      </Container>
    </>
  );
}

export default function AccountPage({ searchParams }: PageProps<"/racun">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Account searchParams={searchParams} />
    </Suspense>
  );
}
