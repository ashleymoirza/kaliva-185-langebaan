import Link from "next/link";
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "outline"
  | "whatsapp"
  | "accent"
  | "stripe-primary"
  | "stripe-ghost"
  | "circle";

export type LinkVariant = Exclude<ButtonVariant, "circle">;
export type Size = "sm" | "md" | "lg" | "xl";

const BASE =
  "inline-flex items-center justify-center gap-2 font-medium transition-all duration-250 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 disabled:opacity-50 disabled:pointer-events-none";

const SIZES: Record<Size, string> = {
  sm: "px-2.5 py-1.5 text-sm gap-1.5",
  md: "px-4 py-2 text-base gap-2",
  lg: "px-5 py-3 text-lg gap-2.5",
  xl: "px-7 py-4 text-xl gap-3",
};

const VARIANTS: Record<LinkVariant, string> = {
  // Primary: Sea Green (trust, lagoon, nature) — Airbnb dark near-black base
  primary:
    "rounded-xl bg-airbnb-text text-white hover:bg-brand-600 shadow-card hover:shadow-card-hover transition-shadow-card",
  // Secondary: Warm sand surface — subtle and elegant
  secondary:
    "rounded-xl bg-sand-100 text-airbnb-text hover:bg-sand-200 border border-sand-200 shadow-card hover:shadow-card-hover transition-shadow-card",
  ghost:
    "rounded-xl text-brand-700 hover:bg-brand-50 transition-colors",
  outline:
    "rounded-xl border-2 border-brand-600 text-brand-600 hover:bg-brand-50 hover:border-brand-700 transition-colors",
  whatsapp:
    "rounded-xl bg-[#25D366] text-white hover:bg-[#1ebe5b] shadow-card hover:shadow-card-hover transition-shadow-card",
  accent:
    "rounded-xl bg-accent-500 text-white hover:bg-accent-600 shadow-card hover:shadow-card-hover transition-shadow-card",
  // Stripe-style precision buttons
  "stripe-primary":
    "rounded-[6px] bg-brand-600 text-white hover:bg-brand-700 font-stripe",
  "stripe-ghost":
    "rounded-[6px] border border-stripe-border-focus bg-transparent text-brand-600 hover:bg-[rgba(13,148,136,0.05)] font-stripe",
};

const circleStyles =
  "inline-flex items-center justify-center w-12 h-12 rounded-full bg-white text-airbnb-text shadow-airbnb-card hover:shadow-airbnb-hover active:scale-[0.95] transition-all duration-150";

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: Size; children: ReactNode }) {
  if (variant === "circle") {
    return (
      <button className={cn(circleStyles, className)} {...props}>
        {children}
      </button>
    );
  }

  return (
    <button className={cn(BASE, VARIANTS[variant], SIZES[size], className)} {...props}>
      {children}
    </button>
  );
}

export function LinkButton({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; variant?: LinkVariant; size?: Size; children: ReactNode }) {
  const external = href.startsWith("http") || href.startsWith("tel:") || href.startsWith("mailto:");
  if (external) {
    return (
      <a className={cn(BASE, VARIANTS[variant], SIZES[size], className)} href={href} {...props}>
        {children}
      </a>
    );
  }
  return (
    <Link className={cn(BASE, VARIANTS[variant], SIZES[size], className)} href={href}>
      {children}
    </Link>
  );
}