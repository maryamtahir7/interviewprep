"use client";

import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

export function SearchBar({ value, onChange, placeholder = "Search…", label = "Search", className }) {
  return (
    <label className={cn("relative block w-full sm:max-w-xs", className)}>
      <span className="sr-only">{label}</span>
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-full border border-input bg-card pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:outline-2 focus:outline-offset-1 focus:outline-ring"
      />
    </label>
  );
}
