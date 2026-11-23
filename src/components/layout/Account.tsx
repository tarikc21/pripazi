import Link from "next/link";
import { t } from "@/i18n";
import { getCurrentUser } from "@/lib/auth";
import { Avatar } from "@/components/ui/Avatar";

export function LoginLink() {
  return (
    <Link
      href="/prijava"
      className="inline-flex h-10 items-center rounded-full border border-border px-5 text-sm font-semibold transition-colors hover:border-primary hover:text-primary"
    >
      {t.nav.login}
    </Link>
  );
}

/** Prijavljeni korisnik u meniju (čita kolačiće, pa je u layoutu unutar Suspense). */
export async function AccountMenu() {
  const user = await getCurrentUser();
  if (!user) return <LoginLink />;
  const firstName = user.fullName.split(" ")[0];
  return (
    <Link
      href="/racun"
      aria-label={t.account.menu}
      className="inline-flex h-10 items-center gap-2 rounded-full border border-border py-1 pr-4 pl-1 text-sm font-semibold transition-colors hover:border-primary hover:text-primary"
    >
      <Avatar name={user.fullName} src={user.avatarUrl} size={32} />
      <span className="max-w-[10ch] truncate">{firstName}</span>
    </Link>
  );
}
