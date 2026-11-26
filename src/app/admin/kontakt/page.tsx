import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Mail } from "lucide-react";
import { t } from "@/i18n";
import { getAdminCounts, getContactMessages, requireAdmin, type AdminContactMessage } from "@/lib/admin";
import { safePagePath } from "@/lib/contact-rules";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/cn";
import { Container } from "@/components/ui/Layout";
import { PageSkeleton } from "@/components/ui/PageParts";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { HandledButton } from "@/components/admin/HandledButton";

const C = t.admin.contact;

export const metadata: Metadata = {
  title: `${t.admin.nav.contact} · ${t.admin.metaTitle}`,
  robots: { index: false, follow: false },
};

function MessageItem({ m }: { m: AdminContactMessage }) {
  const topic = t.info.contact.topics[m.topic];
  const page = safePagePath(m.pagePath);
  // Email je enkodiran da dodatni parametri (npr. ?cc=) u adresi ne mogu promijeniti odgovor
  const mailto = `mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent(C.replySubject(topic))}`;
  return (
    <li className={cn("rounded-card bg-surface p-5 sm:p-6", m.handledAt ? "border border-border" : "shadow-card")}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold break-words">
            {m.name} <span className="font-normal break-all text-muted">· {m.email}</span>
          </p>
          <p className="mt-1 text-sm text-muted">
            {formatDateTime(m.createdAt)}
            {m.fromAccount && ` · ${C.fromAccount}`}
          </p>
        </div>
        <span className="rounded-full bg-bg-soft px-3 py-1 text-xs font-semibold text-primary">{topic}</span>
      </div>
      {m.pagePath && (
        <p className="mt-3 text-sm">
          <span className="text-muted">{C.page}</span>{" "}
          {page ? (
            <Link href={page} className="font-semibold break-all text-primary hover:underline">
              {page}
            </Link>
          ) : (
            <span className="break-all">{m.pagePath}</span>
          )}
        </p>
      )}
      <p className="mt-3 leading-relaxed whitespace-pre-line">{m.message}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <a
          href={mailto}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover"
        >
          <Mail className="size-4" aria-hidden />
          {C.reply}
        </a>
        <HandledButton id={m.id} handled={Boolean(m.handledAt)} />
      </div>
    </li>
  );
}

function MessageList({ id, title, items }: { id: string; title: string; items: AdminContactMessage[] }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="text-xl">
        {title} <span className="text-muted tabular-nums">({items.length})</span>
      </h2>
      {items.length > 0 ? (
        <ul className="mt-4 space-y-4">
          {items.map((m) => (
            <MessageItem key={m.id} m={m} />
          ))}
        </ul>
      ) : (
        <p className="mt-4 rounded-card border border-dashed border-border bg-surface p-6 text-muted">{C.empty}</p>
      )}
    </section>
  );
}

async function AdminContact() {
  await requireAdmin("/admin/kontakt");
  const [counts, messages] = await Promise.all([getAdminCounts(), getContactMessages()]);
  return (
    <>
      <AdminHeader active="kontakt" counts={counts} />
      <Container className="max-w-[960px] space-y-12 py-8 sm:py-10">
        <MessageList id="nerijesene" title={C.unhandledTitle} items={messages.filter((m) => !m.handledAt)} />
        <MessageList id="rijesene" title={C.handledTitle} items={messages.filter((m) => m.handledAt)} />
      </Container>
    </>
  );
}

export default function AdminContactPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AdminContact />
    </Suspense>
  );
}
