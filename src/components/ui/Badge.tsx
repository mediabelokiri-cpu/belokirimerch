import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

type BadgeVariant = "red" | "white" | "outline" | "muted";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const variantClasses: Record<BadgeVariant, string> = {
  red: "bg-[#C92828] text-white border-[#C92828]",
  white: "bg-white text-[#080808] border-white",
  outline: "bg-transparent text-white border-white/40",
  muted: "bg-[#1A1A1A] text-[#D4D4D4] border-[#2A2A2A]",
};

export function Badge({
  variant = "red",
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "belokiri-border-forced inline-flex items-center border px-2.5 py-0.5 font-heading text-[11px] font-bold uppercase tracking-[0.14em]",
        variantClasses[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
