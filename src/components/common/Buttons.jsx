"use client";

import Link from "next/link";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold cursor-pointer transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-55 [&_svg]:size-4 [&_svg]:shrink-0";

const sizes = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-7 text-base",
};

const variants = {
  primary: "bg-primary text-primary-foreground shadow-soft hover:bg-primary/90 hover:-translate-y-px",
  highlight: "bg-coral text-forest shadow-soft hover:bg-terracotta hover:-translate-y-px",
  secondary: "border border-input bg-card text-foreground hover:border-primary/40 hover:bg-secondary",
  ghost: "text-foreground hover:bg-secondary",
  danger: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
};

function resolveHref(to, params, search) {
  let href = to;
  if (params) {
    for (const [key, val] of Object.entries(params)) {
      href = href.replace(`$${key}`, encodeURIComponent(String(val)));
    }
  }
  if (search && Object.keys(search).length > 0) {
    const qs = new URLSearchParams(search).toString();
    if (qs) href = `${href}?${qs}`;
  }
  return href;
}

function ButtonBase({ variant, size = "md", to, params, search, loading = false, disabled, className, children, type = "button", ...props }) {
  const classes = cn(base, sizes[size], variants[variant], className);
  if (to) {
    return (
      <Link href={resolveHref(to, params, search)} className={classes} {...props}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} disabled={disabled || loading} className={classes} {...props}>
      {loading && <Loader2 className="animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

/** Main action on a screen. Pass `to` to render a link instead of a button. */
export function PrimaryButton({ variant = "primary", ...props }) {
  return <ButtonBase variant={variant} {...props} />;
}

/** Quieter action that sits beside a PrimaryButton. */
export function SecondaryButton({ variant = "secondary", ...props }) {
  return <ButtonBase variant={variant} {...props} />;
}

/** Square icon-only button for table row actions. Always give it a `label`. */
export function IconButton({ label, className, children, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground cursor-pointer [&_svg]:size-4",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
