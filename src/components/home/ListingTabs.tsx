"use client";

import { useId, useState, type ReactNode } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

interface Tab {
  id: string;
  label: string;
  href: string;
  hrefLabel: string;
  content: ReactNode;
}

/** Tabovi „Nude pomoć / Traže pomoć". Sadržaj se renderuje na serveru, ovdje se samo prebacuje. */
export function ListingTabs({ title, tabs }: { title: string; tabs: Tab[] }) {
  const [active, setActive] = useState(tabs[0].id);
  const base = useId();
  const current = tabs.find((t) => t.id === active)!;

  return (
    <div>
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-3xl sm:text-4xl">{title}</h2>
          <div role="tablist" aria-label={title} className="mt-5 inline-flex rounded-full border border-border bg-surface p-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`${base}-${tab.id}-tab`}
                aria-selected={tab.id === active}
                aria-controls={`${base}-${tab.id}-panel`}
                onClick={() => setActive(tab.id)}
                className={cn(
                  "h-10 rounded-full px-5 text-sm font-semibold transition-colors",
                  tab.id === active ? "bg-primary text-on-primary" : "text-muted hover:text-text",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
        <ButtonLink href={current.href} variant="secondary">
          {current.hrefLabel}
        </ButtonLink>
      </div>

      {tabs.map((tab) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`${base}-${tab.id}-panel`}
          aria-labelledby={`${base}-${tab.id}-tab`}
          hidden={tab.id !== active}
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
}
