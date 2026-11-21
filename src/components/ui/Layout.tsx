import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-[1200px] px-4 sm:px-6", className)}>{children}</div>;
}

export function Section({
  children,
  tone = "default",
  className,
  id,
  labelledBy,
}: {
  children: ReactNode;
  tone?: "default" | "soft";
  className?: string;
  id?: string;
  labelledBy?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn("py-16 sm:py-24", tone === "soft" ? "bg-bg-soft" : "bg-bg", className)}
    >
      <Container>{children}</Container>
    </section>
  );
}

export function SectionHeader({
  id,
  title,
  subtitle,
  action,
}: {
  id?: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 id={id} className="text-2xl text-text sm:text-4xl">
          {title}
        </h2>
        {subtitle && <p className="mt-2 text-base text-muted sm:text-lg">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
