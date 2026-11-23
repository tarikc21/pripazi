import type { ReactNode } from "react";
import { t } from "@/i18n";
import { cn } from "@/lib/cn";
import { Container } from "@/components/ui/Layout";

/**
 * Okvir za poruke: lista lijevo, razgovor desno (desktop).
 * Na mobitelu se vidi ili lista (bez otvorenog razgovora) ili razgovor.
 */
export function MessagesShell({ list, children, chatOpen }: { list: ReactNode; children?: ReactNode; chatOpen: boolean }) {
  return (
    <Container className="py-4 sm:py-6">
      <div className="grid h-[calc(100svh-64px-68px-2rem)] overflow-hidden rounded-[24px] border border-border bg-surface shadow-card sm:h-[calc(100svh-80px-68px-3rem)] md:h-[calc(100svh-80px-3rem)] lg:grid-cols-[340px_1fr]">
        <aside className={cn("min-h-0 overflow-y-auto border-border lg:block lg:border-r", chatOpen && "hidden")}>
          <h1 className="sticky top-0 z-10 border-b border-border bg-surface px-4 py-4 text-xl">{t.messages.title}</h1>
          {list}
        </aside>
        <section className={cn("min-h-0", !chatOpen && "hidden lg:block")}>{children}</section>
      </div>
    </Container>
  );
}
