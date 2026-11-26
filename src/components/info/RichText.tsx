import Link from "next/link";
import type { ReactNode } from "react";

/** [natpis](/putanja) ili **podebljano** */
const TOKEN = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;

const linkTone = {
  default: "font-semibold text-primary underline-offset-2 hover:underline",
  /** Na tamnoj pozadini (--primary-deep) */
  dark: "font-semibold text-on-dark underline underline-offset-2 hover:no-underline",
} as const;

/**
 * Tekst iz rječnika s linkovima i podebljanim dijelovima, bez HTML-a u tekstovima.
 * Radi i u serverskim i u klijentskim komponentama.
 */
export function RichText({ text, tone = "default" }: { text: string; tone?: keyof typeof linkTone }) {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(TOKEN)) {
    const at = m.index ?? 0;
    if (at > last) out.push(text.slice(last, at));
    if (m[1] !== undefined) {
      out.push(
        m[2].startsWith("/") ? (
          <Link key={at} href={m[2]} className={linkTone[tone]}>
            {m[1]}
          </Link>
        ) : (
          <a key={at} href={m[2]} className={linkTone[tone]} rel="noopener noreferrer" target="_blank">
            {m[1]}
          </a>
        ),
      );
    } else {
      out.push(
        <strong key={at} className="font-semibold">
          {m[3]}
        </strong>,
      );
    }
    last = at + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}
