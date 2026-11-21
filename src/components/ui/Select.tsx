"use client";

import { Check, ChevronDown, Search } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface SelectOption {
  value: string;
  label: string;
  icon?: ReactNode;
}

interface Props {
  /** Ime polja u formi (šalje se preko skrivenog inputa) */
  name?: string;
  /** Kontrolisana vrijednost (npr. iz URL-a) */
  value?: string;
  /** Poziva se kad korisnik izabere opciju */
  onValueChange?: (value: string) => void;
  /** Natpis za čitače ekrana */
  label: string;
  /** Ikona lijevo u polju */
  icon?: ReactNode;
  /** Prva opcija s praznom vrijednošću, npr. „Sve kategorije" */
  allLabel: string;
  options: SelectOption[];
  defaultValue?: string;
  /** Polje za pretragu opcija (za duge liste, npr. gradove) */
  searchable?: boolean;
  searchPlaceholder?: string;
  noResults?: string;
  className?: string;
}

/** Bez razlike između č/ć/š/ž/đ i c/s/z/d, da „bihac" nađe „Bihać". */
function normalize(s: string) {
  return s
    .toLowerCase()
    .replace(/đ/g, "d")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

/** Padajući izbornik u stilu stranice (listbox), radi mišem, dodirom i tastaturom. */
export function Select({
  name,
  value: controlled,
  onValueChange,
  label,
  icon,
  allLabel,
  options,
  defaultValue = "",
  searchable = false,
  searchPlaceholder,
  noResults,
  className,
}: Props) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const [open, setOpen] = useState(false);
  const [inner, setInner] = useState(defaultValue);
  const value = controlled ?? inner;
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const all: SelectOption[] = useMemo(() => [{ value: "", label: allLabel }, ...options], [allLabel, options]);
  const visible = useMemo(() => {
    if (!query.trim()) return all;
    const q = normalize(query.trim());
    return options.filter((o) => normalize(o.label).includes(q));
  }, [all, options, query]);

  const selected = all.find((o) => o.value === value) ?? all[0];

  function openList() {
    setQuery("");
    setActive(Math.max(0, all.findIndex((o) => o.value === value)));
    setOpen(true);
  }

  function close(focusButton = false) {
    setOpen(false);
    if (focusButton) buttonRef.current?.focus();
  }

  function choose(o: SelectOption) {
    setInner(o.value);
    onValueChange?.(o.value);
    close(true);
  }

  // Fokus u listu / pretragu kad se otvori
  useEffect(() => {
    if (!open) return;
    // preventScroll: fokus ne smije pomjeriti stranicu
    (searchable ? inputRef.current : listRef.current)?.focus({ preventScroll: true });
  }, [open, searchable]);

  // Zatvori na klik izvan
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close();
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  // Aktivna opcija uvijek vidljiva. Skroluje se SAMO lista (scrollIntoView bi pomjerio i cijelu stranicu).
  useEffect(() => {
    if (!open) return;
    const list = listRef.current;
    const item = list?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    if (!list || !item) return;
    const top = item.offsetTop - list.offsetTop;
    const bottom = top + item.offsetHeight;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
  }, [active, open]);

  function onButtonKey(e: KeyboardEvent) {
    if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      openList();
    }
  }

  function onListKey(e: KeyboardEvent) {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActive((i) => Math.min(i + 1, visible.length - 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActive((i) => Math.max(i - 1, 0));
        break;
      case "Home":
        if (!searchable) {
          e.preventDefault();
          setActive(0);
        }
        break;
      case "End":
        if (!searchable) {
          e.preventDefault();
          setActive(visible.length - 1);
        }
        break;
      case "Enter":
        e.preventDefault();
        if (visible[active]) choose(visible[active]);
        break;
      case "Escape":
        e.preventDefault();
        close(true);
        break;
      case "Tab":
        close();
        break;
    }
  }

  const listId = `${id}-list`;
  const optionId = (i: number) => `${id}-opt-${i}`;

  return (
    <div ref={rootRef} className={cn("relative flex-1", className)}>
      {name && <input type="hidden" name={name} value={value} />}
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`${label}: ${selected.label}`}
        onClick={() => (open ? close() : openList())}
        onKeyDown={onButtonKey}
        className={cn(
          "flex h-12 w-full items-center gap-3 rounded-full border bg-bg px-4 text-left text-sm font-medium text-text transition-colors outline-none",
          "hover:border-primary/40 focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15",
          open ? "border-primary ring-4 ring-primary/15" : "border-border",
        )}
      >
        {icon && (
          <span className="text-primary" aria-hidden>
            {icon}
          </span>
        )}
        <span className={cn("flex-1 truncate", !value && "text-muted")}>{selected.label}</span>
        <ChevronDown className={cn("size-4 shrink-0 text-muted transition-transform", open && "rotate-180")} aria-hidden />
      </button>

      {open && (
        <div className="absolute top-[calc(100%+8px)] left-0 z-30 w-full min-w-[240px] origin-top animate-[dropdown-in_140ms_ease-out] rounded-2xl border border-border bg-surface p-1.5 shadow-float">
          {searchable && (
            <div className="relative mb-1.5">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                }}
                onKeyDown={onListKey}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                aria-controls={listId}
                aria-activedescendant={visible[active] ? optionId(active) : undefined}
                role="combobox"
                aria-expanded
                aria-autocomplete="list"
                className="h-10 w-full rounded-xl bg-bg pr-3 pl-9 text-sm outline-none placeholder:text-muted focus:ring-2 focus:ring-primary/25 focus-visible:outline-none"
              />
            </div>
          )}
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            aria-label={label}
            tabIndex={searchable ? undefined : -1}
            aria-activedescendant={!searchable && visible[active] ? optionId(active) : undefined}
            onKeyDown={searchable ? undefined : onListKey}
            className="max-h-72 overflow-y-auto overscroll-contain outline-none"
          >
            {visible.length === 0 && <li className="px-3 py-3 text-sm text-muted">{noResults}</li>}
            {visible.map((o, i) => {
              const isSelected = o.value === value;
              return (
                <li
                  key={o.value || "__all"}
                  id={optionId(i)}
                  data-index={i}
                  role="option"
                  aria-selected={isSelected}
                  onPointerMove={() => setActive(i)}
                  onClick={() => choose(o)}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm",
                    i === active && "bg-bg-soft",
                    isSelected ? "font-semibold text-primary" : "text-text",
                  )}
                >
                  {o.icon && (
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-bg-soft text-primary" aria-hidden>
                      {o.icon}
                    </span>
                  )}
                  <span className="flex-1 truncate">{o.label}</span>
                  {isSelected && <Check className="size-4 shrink-0" aria-hidden />}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
