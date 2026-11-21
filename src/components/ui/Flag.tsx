import { countryNames } from "@/lib/format";
import { cn } from "@/lib/cn";

/*
 * Male SVG zastavice. Emoji zastavice se na Windowsu prikazuju samo kao slova („DE"),
 * pa crtamo svoje. Boje zastava su dio podataka, ne teme, zato su ovdje kao hex.
 */
type Shape =
  | { kind: "h"; stripes: string[] } // vodoravne trake
  | { kind: "v"; stripes: string[] } // uspravne trake
  | { kind: "custom"; svg: React.ReactNode };

const flags: Record<string, Shape> = {
  DE: { kind: "h", stripes: ["#000000", "#DD0000", "#FFCE00"] },
  AT: { kind: "h", stripes: ["#C8102E", "#FFFFFF", "#C8102E"] },
  NL: { kind: "h", stripes: ["#AE1C28", "#FFFFFF", "#21468B"] },
  HR: { kind: "h", stripes: ["#FF0000", "#FFFFFF", "#171796"] },
  SI: { kind: "h", stripes: ["#FFFFFF", "#0000FF", "#FF0000"] },
  FR: { kind: "v", stripes: ["#002395", "#FFFFFF", "#ED2939"] },
  IT: { kind: "v", stripes: ["#009246", "#FFFFFF", "#CE2B37"] },
  CH: {
    kind: "custom",
    svg: (
      <>
        <rect width="24" height="16" fill="#D52B1E" />
        <rect x="10.5" y="3.5" width="3" height="9" fill="#FFFFFF" />
        <rect x="7.5" y="6.5" width="9" height="3" fill="#FFFFFF" />
      </>
    ),
  },
  SE: {
    kind: "custom",
    svg: (
      <>
        <rect width="24" height="16" fill="#006AA7" />
        <rect x="7" width="3" height="16" fill="#FECC00" />
        <rect y="6.5" width="24" height="3" fill="#FECC00" />
      </>
    ),
  },
  US: {
    kind: "custom",
    svg: (
      <>
        <rect width="24" height="16" fill="#FFFFFF" />
        {[0, 2, 4, 6, 8, 10, 12].map((i) => (
          <rect key={i} y={(i * 16) / 13} width="24" height={16 / 13} fill="#B22234" />
        ))}
        <rect width="10" height={(7 * 16) / 13} fill="#3C3B6E" />
      </>
    ),
  },
  BA: {
    kind: "custom",
    svg: (
      <>
        <rect width="24" height="16" fill="#002395" />
        <path d="M6 0h11v16z" fill="#FECB00" />
      </>
    ),
  },
};

export function Flag({ country, className }: { country: string; className?: string }) {
  const shape = flags[country.toUpperCase()];
  const label = countryNames[country.toUpperCase()] ?? country;
  return (
    <svg
      viewBox="0 0 24 16"
      role="img"
      aria-label={label}
      className={cn("inline-block h-3.5 w-[21px] shrink-0 overflow-hidden rounded-[3px] ring-1 ring-border", className)}
    >
      <title>{label}</title>
      {!shape && <rect width="24" height="16" fill="#E5E5E5" />}
      {shape?.kind === "h" &&
        shape.stripes.map((c, i) => <rect key={i} y={(i * 16) / 3} width="24" height={16 / 3 + 0.1} fill={c} />)}
      {shape?.kind === "v" &&
        shape.stripes.map((c, i) => <rect key={i} x={i * 8} width="8.1" height="16" fill={c} />)}
      {shape?.kind === "custom" && shape.svg}
    </svg>
  );
}
