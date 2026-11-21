import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "light" | "outline-light";
type Size = "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-colors duration-200 disabled:opacity-50 disabled:pointer-events-none";

const variants: Record<Variant, string> = {
  primary: "bg-primary text-on-primary hover:bg-primary-hover",
  secondary: "border border-border bg-surface text-text hover:border-primary hover:text-primary",
  light: "bg-surface text-text hover:bg-bg-soft",
  "outline-light": "border border-on-dark/70 text-on-dark hover:bg-on-dark/10 hover:border-on-dark",
};

const sizes: Record<Size, string> = {
  md: "h-11 px-5 text-sm",
  lg: "h-13 px-6 text-base",
};

interface CommonProps {
  variant?: Variant;
  size?: Size;
  /** Mali obojeni krug s ikonom lijevo od teksta */
  leadingIcon?: ReactNode;
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
}

function Inner({ leadingIcon, icon, children, size = "md" }: Pick<CommonProps, "leadingIcon" | "icon" | "children" | "size">) {
  return (
    <>
      {leadingIcon && (
        <span
          className={cn(
            "-ml-3 grid place-items-center rounded-full bg-primary text-on-primary",
            size === "lg" ? "size-9" : "size-8",
          )}
          aria-hidden
        >
          {leadingIcon}
        </span>
      )}
      {icon && <span aria-hidden>{icon}</span>}
      {children}
    </>
  );
}

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  leadingIcon,
  icon,
  className,
  children,
  ...rest
}: CommonProps & Omit<ComponentProps<typeof Link>, "className" | "children">) {
  return (
    <Link href={href} className={cn(base, variants[variant], sizes[size], !!leadingIcon && "pl-4", className)} {...rest}>
      <Inner leadingIcon={leadingIcon} icon={icon} size={size}>
        {children}
      </Inner>
    </Link>
  );
}

export function Button({
  variant = "primary",
  size = "md",
  leadingIcon,
  icon,
  className,
  children,
  type = "button",
  ...rest
}: CommonProps & Omit<ComponentProps<"button">, "className" | "children">) {
  return (
    <button type={type} className={cn(base, variants[variant], sizes[size], !!leadingIcon && "pl-4", className)} {...rest}>
      <Inner leadingIcon={leadingIcon} icon={icon} size={size}>
        {children}
      </Inner>
    </button>
  );
}
