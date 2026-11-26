import type { Metadata } from "next";
import { Suspense } from "react";
import { Flag, MessageCircle, Phone, ShieldCheck, type LucideIcon } from "lucide-react";
import { t } from "@/i18n";
import { isContactTopic, safePagePath } from "@/lib/contact-rules";
import { Container } from "@/components/ui/Layout";
import { InfoHeader } from "@/components/info/InfoParts";
import { RichText } from "@/components/info/RichText";
import { ContactForm } from "@/components/info/ContactForm";

const C = t.info.contact;

const helpIcons: Record<(typeof C.help)[number]["icon"], LucideIcon> = {
  message: MessageCircle,
  report: Flag,
  emergency: Phone,
  safety: ShieldCheck,
};

export const metadata: Metadata = {
  title: C.metaTitle,
  description: C.metaDescription,
  alternates: { canonical: "/kontakt" },
};

/** Tema i stranica iz adrese (npr. /kontakt?tema=prijava&stranica=/oglas/…) čitaju se unutar Suspense. */
async function PrefilledForm({ searchParams }: { searchParams: PageProps<"/kontakt">["searchParams"] }) {
  const sp = await searchParams;
  return <ContactForm defaultTopic={isContactTopic(sp.tema) ? sp.tema : undefined} page={safePagePath(sp.stranica)} />;
}

export default function ContactPage({ searchParams }: PageProps<"/kontakt">) {
  return (
    <>
      <InfoHeader title={C.title} subtitle={C.subtitle} />
      <Container className="py-10 sm:py-14">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-10">
          <section aria-labelledby="kontakt-forma" className="rounded-card bg-surface p-5 shadow-card sm:p-8">
            <h2 id="kontakt-forma" className="text-2xl">
              {C.formTitle}
            </h2>
            <p className="mt-2 text-sm text-muted">{C.formHint}</p>
            <div className="mt-6">
              <Suspense fallback={<ContactForm />}>
                <PrefilledForm searchParams={searchParams} />
              </Suspense>
            </div>
          </section>

          <aside aria-label={C.helpLabel} className="space-y-4">
            {C.help.map((h) => {
              const Icon = helpIcons[h.icon];
              return (
                <div key={h.title} className="flex gap-4 rounded-card border border-border bg-surface p-5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-bg-soft text-primary">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <div>
                    <h3 className="font-semibold">{h.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted">
                      <RichText text={h.text} />
                    </p>
                  </div>
                </div>
              );
            })}
          </aside>
        </div>
      </Container>
    </>
  );
}
