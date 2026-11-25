"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { Menu, Plus, X } from "lucide-react";
import { t } from "@/i18n";

export interface NovaNavLink {
  href: string;
  label: string;
}

const n = t.nova.nav;

/**
 * Meni za mobitel i tablet: dugme otvara panel s linkovima (obrazac „disclosure", bez zaključavanja fokusa).
 * Zatvara se na Escape, klik van panela i klik na link.
 */
export function NovaMenu({ links }: { links: NovaNavLink[] }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const close = () => setOpen(false);
  const linkClass =
    "flex min-h-12 items-center rounded-[10px] px-3 text-lg font-bold text-nv-heading transition-colors hover:bg-nv-bg";

  return (
    <div ref={wrapRef} className="lg:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? n.closeMenu : n.openMenu}
        onClick={() => setOpen((o) => !o)}
        className="grid size-12 cursor-pointer place-items-center rounded-[10px] border border-nv-control-border bg-white text-nv-heading transition-colors hover:bg-nv-bg"
      >
        {open ? <X className="size-6" aria-hidden /> : <Menu className="size-6" aria-hidden />}
      </button>

      <div
        id={panelId}
        hidden={!open}
        className="absolute inset-x-0 top-full border-b border-nv-border bg-white shadow-nv-lift"
      >
        <nav aria-label={n.label} className="mx-auto max-w-[1200px] px-4 pt-3 pb-5 sm:px-6">
          <ul className="flex flex-col gap-1">
            {links.map((l) => (
              <li key={l.href}>
                {l.href.startsWith("#") ? (
                  <a href={l.href} onClick={close} className={linkClass}>
                    {l.label}
                  </a>
                ) : (
                  <Link href={l.href} onClick={close} className={linkClass}>
                    {l.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
          <Link
            href="/oglas/novi"
            onClick={close}
            className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-nv-primary-strong text-lg font-bold text-white transition-colors hover:bg-nv-heading"
          >
            <Plus className="size-5" aria-hidden />
            {n.post}
          </Link>
        </nav>
      </div>
    </div>
  );
}
