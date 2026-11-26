import type { ReactNode } from "react";
import { CalendarDays, ChevronDown } from "lucide-react";
import { t } from "@/i18n";
import type { InfoBlock, InfoSection, LegalDocument } from "@/i18n/bs-info";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";
import { siteUrl } from "@/lib/site";
import { Container } from "@/components/ui/Layout";
import { Breadcrumbs, PageHeader } from "@/components/ui/PageParts";
import { RichText } from "./RichText";

const I = t.info;

/** Zaglavlje informativne stranice: putanja Početna › naslov, naslov i podnaslov. */
export function InfoHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <PageHeader
      title={title}
      subtitle={subtitle}
      breadcrumbs={<Breadcrumbs items={[{ name: t.nav.home, href: "/" }, { name: title }]} siteUrl={siteUrl} />}
    >
      {children}
    </PageHeader>
  );
}

/** Lista s tačkama u boji stranice; stavke mogu imati linkove i podebljan tekst. */
export function Bullets({
  items,
  className,
  tone = "default",
}: {
  items: readonly string[];
  className?: string;
  tone?: "default" | "warning" | "dark";
}) {
  return (
    <ul className={cn("space-y-2.5", className)}>
      {items.map((item) => (
        <li key={item} className="flex gap-3 leading-relaxed">
          <span
            className={cn(
              "mt-2.5 size-1.5 shrink-0 rounded-full",
              tone === "warning" ? "bg-accent" : tone === "dark" ? "bg-on-dark-muted" : "bg-primary",
            )}
            aria-hidden
          />
          <span>
            <RichText text={item} tone={tone === "dark" ? "dark" : "default"} />
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Pasusi i liste jednog poglavlja. */
export function Blocks({ blocks }: { blocks: readonly InfoBlock[] }) {
  return blocks.map((b, i) =>
    typeof b === "string" ? (
      <p key={i} className="mt-4 leading-relaxed">
        <RichText text={b} />
      </p>
    ) : (
      <Bullets key={i} items={b.list} className="mt-4" />
    ),
  );
}

function TocLinks({ sections }: { sections: readonly InfoSection[] }) {
  return (
    <ol className="space-y-0.5 text-sm">
      {sections.map((s, i) => (
        <li key={s.id}>
          <a
            href={`#${s.id}`}
            className="flex min-h-10 items-center gap-2 rounded-xl px-3 py-1.5 text-muted transition-colors hover:bg-bg-soft hover:text-primary"
          >
            <span className="w-5 shrink-0 tabular-nums" aria-hidden>
              {i + 1}.
            </span>
            {s.title}
          </a>
        </li>
      ))}
    </ol>
  );
}

/** Sadržaj: na mobitelu sklopiv, na desktopu stoji sa strane dok se čita. */
function Toc({ sections }: { sections: readonly InfoSection[] }) {
  return (
    <>
      <details className="group mb-10 rounded-card border border-border bg-surface lg:hidden">
        <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between gap-3 px-5 font-semibold [&::-webkit-details-marker]:hidden">
          {I.toc}
          <ChevronDown className="size-5 text-primary transition-transform group-open:rotate-180" aria-hidden />
        </summary>
        <nav aria-label={I.toc} className="px-2 pb-3">
          <TocLinks sections={sections} />
        </nav>
      </details>
      <nav aria-label={I.toc} className="hidden lg:sticky lg:top-24 lg:block lg:self-start">
        <p className="mb-2 px-3 text-xs font-semibold tracking-wider text-muted uppercase">{I.toc}</p>
        <TocLinks sections={sections} />
      </nav>
    </>
  );
}

/** Pravila korištenja i Politika privatnosti: datum izmjene, sadržaj i numerisana poglavlja. */
export function LegalDocumentView({ doc }: { doc: LegalDocument }) {
  return (
    <>
      <InfoHeader title={doc.title} subtitle={doc.subtitle}>
        <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 text-sm text-muted">
          <CalendarDays className="size-4 text-primary" aria-hidden />
          {I.updated(formatDate(doc.updated))}
        </p>
      </InfoHeader>
      <Container className="py-10 sm:py-14">
        <div className="lg:grid lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-14">
          <Toc sections={doc.sections} />
          <article className="max-w-[720px] text-text">
            <p className="text-lg leading-relaxed">{doc.intro}</p>
            {doc.sections.map((s, i) => (
              <section
                key={s.id}
                id={s.id}
                aria-labelledby={`${s.id}-naslov`}
                className="mt-10 scroll-mt-24 border-t border-border pt-8"
              >
                <h2 id={`${s.id}-naslov`} className="flex gap-2.5 text-xl sm:text-2xl">
                  <span className="text-primary tabular-nums" aria-hidden>
                    {i + 1}.
                  </span>
                  {s.title}
                </h2>
                <Blocks blocks={s.blocks} />
              </section>
            ))}
          </article>
        </div>
      </Container>
    </>
  );
}
