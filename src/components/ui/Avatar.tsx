import Image from "next/image";
import { cn } from "@/lib/cn";
import { initials } from "@/lib/format";

export function Avatar({ name, src, size = 40, className }: { name: string; src: string | null; size?: number; className?: string }) {
  return (
    <span
      className={cn("relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-bg-soft text-sm font-semibold text-primary", className)}
      style={{ width: size, height: size }}
    >
      {src ? <Image src={src} alt="" fill sizes={`${size}px`} className="object-cover" /> : initials(name)}
    </span>
  );
}
