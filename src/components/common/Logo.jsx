import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("size-9 shrink-0", className)} aria-hidden="true">
      <rect width="64" height="64" rx="16" className="fill-forest" />
      <path d="M18 22a6 6 0 0 1 6-6h16a6 6 0 0 1 6 6v12a6 6 0 0 1-6 6H30l-8 7v-7.4A6 6 0 0 1 18 34Z" className="fill-cream" />
      <path d="m26 28 4.5 4.5L39 24" fill="none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="stroke-coral" />
    </svg>
  );
}

export function Logo({ to = "/", className, onDark = false }) {
  return (
    <Link href={to} className={cn("inline-flex items-center gap-2.5 rounded-lg", className)}>
      <LogoMark className={onDark ? "ring-1 ring-sage/40 rounded-[10px]" : ""} />
      <span className={cn("font-display text-lg font-semibold tracking-tight", onDark ? "text-cream" : "text-foreground")}>
        InterviewPrep <span className="text-coral">AI</span>
      </span>
    </Link>
  );
}
