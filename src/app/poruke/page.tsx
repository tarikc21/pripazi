import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { MessageCircle } from "lucide-react";
import { t } from "@/i18n";
import { getCurrentUser } from "@/lib/auth";
import { getConversations } from "@/lib/messages";
import { ButtonLink } from "@/components/ui/Button";
import { PageSkeleton } from "@/components/ui/PageParts";
import { ConversationList } from "@/components/messages/ConversationList";
import { MessagesShell } from "@/components/messages/MessagesShell";

export const metadata: Metadata = { title: t.messages.metaTitle, robots: { index: false } };

function Empty() {
  return (
    <div className="flex h-full flex-col items-center justify-center p-8 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-bg-soft text-primary">
        <MessageCircle className="size-6" aria-hidden />
      </span>
      <p className="mt-4 text-lg font-semibold">{t.messages.empty}</p>
      <p className="mt-1 text-sm text-muted">{t.messages.emptyText}</p>
      <ButtonLink href="/nudim" className="mt-5">
        {t.messages.emptyCta}
      </ButtonLink>
    </div>
  );
}

async function Inbox() {
  const user = await getCurrentUser();
  if (!user) redirect("/prijava?next=/poruke");
  const items = await getConversations(user.id);
  return (
    <MessagesShell chatOpen={false} list={items.length ? <ConversationList items={items} /> : <Empty />}>
      <div className="flex h-full items-center justify-center p-8 text-center text-muted">
        {items.length ? t.messages.selectConversation : null}
      </div>
    </MessagesShell>
  );
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Inbox />
    </Suspense>
  );
}
