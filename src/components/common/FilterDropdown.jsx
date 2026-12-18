"use client";

import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/** Compact select for table filters. An empty value means "show everything". */
export function FilterDropdown({ label, value, onChange, options, allLabel, className }) {
  return (
    <label className={cn("relative inline-block", className)}>
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full cursor-pointer appearance-none rounded-full border border-input bg-card pl-4 pr-9 text-sm font-medium text-foreground transition-colors hover:border-primary/40 focus:border-primary focus:outline-2 focus:outline-offset-1 focus:outline-ring"
      >
        <option value="">{allLabel ?? `All ${label.toLowerCase()}`}</option>
        {options.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
    </label>
  );
}
