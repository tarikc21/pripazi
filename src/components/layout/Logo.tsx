import { cn } from "@/lib/cn";

/** Logo: znak (kućica s tačkom) + natpis „pripazi.ba". Boja se nasljeđuje (currentColor), „.ba" je u akcent boji. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <svg viewBox="0 0 32 32" className="size-7" aria-hidden>
        <path
          d="M5 14.5 16 5l11 9.5V26a1.5 1.5 0 0 1-1.5 1.5h-19A1.5 1.5 0 0 1 5 26z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <circle cx="16" cy="18.5" r="3.4" className="fill-accent" />
      </svg>
      <span className="wordmark text-[1.6rem] leading-none">
        pripazi<span className="text-accent">.ba</span>
      </span>
    </span>
  );
}
