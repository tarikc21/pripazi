import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { t } from "@/i18n";
import { getCurrentUser } from "@/lib/auth";
import { getUnreadCount } from "@/lib/messages";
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
  const unread = await getUnreadCount(user.id);
  return (
    <div className="flex items-center gap-2">
      <Link
        href="/poruke"
        aria-label={unread ? `${t.messages.title}: ${t.messages.unread(unread)}` : t.messages.title}
        className="relative hidden size-10 place-items-center rounded-full border border-border transition-colors hover:border-primary hover:text-primary md:grid"
      >
        <MessageCircle className="size-5" aria-hidden />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-bold text-text">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </Link>
    <Link
      href="/racun"
      aria-label={t.account.menu}
      className="inline-flex h-10 items-center gap-2 rounded-full border border-border py-1 pr-4 pl-1 text-sm font-semibold transition-colors hover:border-primary hover:text-primary"
    >
      <Avatar name={user.fullName} src={user.avatarUrl} size={32} />
      <span className="max-w-[10ch] truncate">{firstName}</span>
    </Link>
    </div>
  );
}
