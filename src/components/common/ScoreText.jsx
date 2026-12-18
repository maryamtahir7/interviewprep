import { cn } from "@/lib/utils";
import { scoreTone } from "@/utils/format";

const toneClass = { strong: "text-forest dark:text-sage", fair: "text-deep-sage dark:text-peach", weak: "text-destructive", none: "text-muted-foreground" };

export function ScoreText({ score, suffix = "", className }) {
  return (
    <span className={cn("font-semibold tabular-nums", toneClass[scoreTone(score)], className)}>
      {score == null ? "—" : `${score}${suffix}`}
    </span>
  );
}

export function ScoreBar({ score, className }) {
  const tone = scoreTone(score);
  return (
    <div className={cn("h-2 w-full overflow-hidden rounded-full bg-muted", className)} role="img" aria-label={`${score} out of 100`}>
      <div
        className={cn("h-full rounded-full transition-all duration-500", tone === "strong" ? "bg-forest dark:bg-sage" : tone === "fair" ? "bg-sage" : "bg-coral")}
        style={{ width: `${score}%` }}
      />
    </div>
  );
}
