import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-[#C92828] text-white border border-[#C92828] hover:bg-[#A81F1F] hover:border-[#A81F1F]",
  secondary:
    "bg-white text-[#080808] border border-white hover:bg-[#E5E5E5] hover:border-[#E5E5E5]",
  outline:
    "bg-transparent text-white border border-white/40 hover:border-white hover:bg-white/10",
  ghost:
    "bg-transparent text-white border border-transparent hover:bg-white/10",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "min-h-[40px] px-4 py-2 text-xs tracking-[0.14em]",
  md: "min-h-[48px] px-6 py-3 text-sm tracking-[0.16em]",
  lg: "min-h-[54px] px-8 py-3.5 text-base tracking-[0.18em]",
};

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  type = "button",
  className,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={cn(
        "belokiri-border-forced inline-flex items-center justify-center gap-2 font-heading font-bold uppercase transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
        variantClasses[variant],
        sizeClasses[size],
        fullWidth && "w-full",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
