import Link from "next/link";
import type { ConversationSummary } from "@/lib/messages";
import { t } from "@/i18n";
import { cn } from "@/lib/cn";
import { Avatar } from "@/components/ui/Avatar";
import { TimeAgo } from "@/components/ui/TimeAgo";

/** Lista razgovora (lijevo na desktopu, cijeli ekran na mobitelu). */
export function ConversationList({ items, activeId }: { items: ConversationSummary[]; activeId?: number }) {
  return (
    <ul className="divide-y divide-border">
      {items.map((c) => (
        <li key={c.id}>
          <Link
            href={`/poruke/${c.id}`}
            aria-current={c.id === activeId ? "page" : undefined}
            className={cn(
              "flex gap-3 px-4 py-4 transition-colors hover:bg-bg-soft",
              c.id === activeId && "bg-bg-soft",
            )}
          >
            <Avatar name={c.other.fullName} src={c.other.avatarUrl} size={44} />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <p className={cn("truncate", c.unread ? "font-bold" : "font-semibold")}>{c.other.fullName}</p>
                <TimeAgo iso={c.lastAt} className="shrink-0 text-xs text-muted" />
              </div>
              <p className="truncate text-xs text-muted">{c.listing?.title ?? t.messages.listingInactive}</p>
              <div className="mt-0.5 flex items-center justify-between gap-2">
                <p className={cn("truncate text-sm", c.unread ? "font-semibold text-text" : "text-muted")}>
                  {c.lastMessage ? `${c.lastMessage.fromMe ? `${t.messages.you}: ` : ""}${c.lastMessage.body}` : ""}
                </p>
                {c.unread > 0 && (
                  <span className="grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-accent px-1.5 text-[11px] font-bold text-text">
                    {c.unread}
                  </span>
                )}
              </div>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
