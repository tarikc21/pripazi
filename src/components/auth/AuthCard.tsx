import Link from "next/link";
import type { ReactNode } from "react";
import { Container } from "@/components/ui/Layout";

/** Okvir za stranice prijave i registracije. */
export function AuthCard({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: { text: string; link: string; href: string };
}) {
  return (
    <div className="hero-bg">
      <Container className="flex justify-center py-10 sm:py-16">
        <div className="w-full max-w-[460px] rounded-[28px] border border-border bg-surface p-6 shadow-float sm:p-9">
          <h1 className="text-3xl">{title}</h1>
          <p className="mt-2 text-muted">{subtitle}</p>
          <div className="mt-7">{children}</div>
          <p className="mt-7 border-t border-border pt-5 text-center text-sm text-muted">
            {footer.text}{" "}
            <Link href={footer.href} className="font-semibold text-primary hover:underline">
              {footer.link}
            </Link>
          </p>
        </div>
      </Container>
    </div>
  );
}

export function AuthCardSkeleton() {
  return (
    <div className="hero-bg" aria-hidden>
      <Container className="flex justify-center py-10 sm:py-16">
        <div className="h-[520px] w-full max-w-[460px] animate-pulse rounded-[28px] border border-border bg-surface" />
      </Container>
    </div>
  );
}
