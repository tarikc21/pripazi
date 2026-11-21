import type { Frequency } from "@/lib/types";

/** Vrijednosti filtera (dijele ih server i klijent, bez podataka iz baze). */
export const FREQUENCIES: Frequency[] = ["jednom", "sedmicno", "mjesecno", "po_dogovoru"];
export const MIN_RATINGS = [4, 4.5] as const;
