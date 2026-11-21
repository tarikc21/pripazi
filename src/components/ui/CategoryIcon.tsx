import { HeartHandshake, House, PawPrint, Wrench, type LucideProps } from "lucide-react";
import type { CategoryIcon as IconName } from "@/lib/types";

const icons = {
  home: House,
  "heart-handshake": HeartHandshake,
  "paw-print": PawPrint,
  wrench: Wrench,
} satisfies Record<IconName, unknown>;

export function CategoryIcon({ name, ...props }: { name: IconName } & LucideProps) {
  const Icon = icons[name];
  return <Icon strokeWidth={1.75} aria-hidden {...props} />;
}
