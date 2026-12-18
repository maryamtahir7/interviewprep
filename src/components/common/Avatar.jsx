import { cn } from "@/lib/utils";
import { initials } from "@/utils/format";

export function Avatar({ name, avatarUrl, size = "md", className }) {
  const sizes = { sm: "size-8 text-xs", md: "size-10 text-sm", lg: "size-20 text-2xl" };
  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name ? `${name}'s avatar` : "User avatar"}
        className={cn("shrink-0 rounded-full object-cover ring-1 ring-border", sizes[size], className)}
      />
    );
  }
  return (
    <span className={cn("inline-flex shrink-0 items-center justify-center rounded-full bg-peach font-semibold text-forest", sizes[size], className)} aria-hidden="true">
      {initials(name)}
    </span>
  );
}

/** Name + secondary line with an avatar, for table cells and lists. */
export function PersonCell({ name, detail, avatarUrl }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar name={name} avatarUrl={avatarUrl} size="sm" />
      <div className="min-w-0">
        <p className="truncate font-medium text-foreground">{name}</p>
        {detail && <p className="truncate text-xs text-muted-foreground">{detail}</p>}
      </div>
    </div>
  );
}
