import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { t } from "@/i18n";
import { getCurrentUser } from "@/lib/auth";
import { getConversation, getConversations } from "@/lib/messages";
import { PageSkeleton } from "@/components/ui/PageParts";
import { Chat } from "@/components/messages/Chat";
import { ConversationList } from "@/components/messages/ConversationList";
import { MessagesShell } from "@/components/messages/MessagesShell";
import { DealBar } from "@/components/messages/DealBar";
import { formatDateTime } from "@/lib/format";

export const metadata: Metadata = { title: t.messages.metaTitle, robots: { index: false } };

async function Conversation({ params }: { params: PageProps<"/poruke/[id]">["params"] }) {
  const { id: raw } = await params;
  const id = Number(raw);
  const user = await getCurrentUser();
  if (!user) redirect(`/prijava?next=${encodeURIComponent(`/poruke/${raw}`)}`);
  if (!Number.isInteger(id)) notFound();

  const [conv, items] = await Promise.all([getConversation(id, user.id), getConversations(user.id)]);
  if (!conv) notFound();

  // Stanje dogovora i recenzije (vrijeme se računa na serveru, pri svakom zahtjevu)
  const meConfirmed = conv.meIsA ? conv.deal.a : conv.deal.b;
  const otherConfirmed = conv.meIsA ? conv.deal.b : conv.deal.a;
  const dealBar = (
    <DealBar
      conversationId={conv.id}
      otherName={conv.other.fullName}
      meConfirmed={meConfirmed}
      otherConfirmed={otherConfirmed}
      confirmedAtLabel={conv.deal.confirmedAt ? formatDateTime(conv.deal.confirmedAt) : null}
      opensAtLabel={conv.reviewOpensAt ? formatDateTime(conv.reviewOpensAt) : null}
      reviewOpen={conv.reviewOpen}
      myReviewRating={conv.myReviewRating}
      otherReviewed={conv.otherReviewed}
    />
  );

  return (
    <MessagesShell chatOpen list={<ConversationList items={items} activeId={id} />}>
      <Chat key={conv.id} conversationId={conv.id} me={user.id} other={conv.other} listing={conv.listing} initial={conv.messages} toolbar={dealBar} />
    </MessagesShell>
  );
}

export default function ConversationPage({ params }: PageProps<"/poruke/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Conversation params={params} />
    </Suspense>
  );
}
