import Link from "next/link";
import { t } from "@/i18n";
import { getCurrentUser } from "@/lib/auth";
import { NovaAvatar } from "./NovaParts";

const n = t.nova.nav;

export function NovaLoginLink() {
  return (
    <Link
      href="/prijava"
      className="inline-flex h-12 items-center rounded-[10px] px-4 text-base font-bold text-nv-primary-strong transition-colors hover:bg-nv-bg"
    >
      {n.login}
    </Link>
  );
}

/** Prijavljeni korisnik u meniju. Čita kolačiće, pa se renderuje samo unutar <Suspense>. */
export async function NovaAccount() {
  const user = await getCurrentUser();
  if (!user) return <NovaLoginLink />;
  const firstName = user.fullName.split(" ")[0];
  return (
    <Link
      href="/racun"
      aria-label={`${n.account}: ${user.fullName}`}
      className="inline-flex h-12 items-center gap-2 rounded-[10px] px-1.5 text-base font-bold text-nv-heading transition-colors hover:bg-nv-bg sm:pr-3"
    >
      <NovaAvatar name={user.fullName} src={user.avatarUrl} size={36} />
      <span className="hidden max-w-[10ch] truncate sm:inline">{firstName}</span>
    </Link>
  );
}
