import { Check } from "lucide-react";
import { Logo } from "@/components/common";

const points = ["Role-specific mock interviews", "Scores and feedback on every answer", "Progress tracking across sessions"];

/** Two-column shell for the login and registration pages. */
export function AuthLayout({ title, description, children, footer }) {
  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="relative hidden overflow-hidden bg-forest p-12 text-cream lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-24 -top-24 size-80 rounded-full bg-deep-sage" aria-hidden="true" />
        <div className="absolute -bottom-28 -left-20 size-72 rounded-full bg-terracotta/30" aria-hidden="true" />
        <Logo onDark className="relative" />
        <div className="relative">
          <p className="font-display text-4xl font-semibold leading-tight">Prepare Smarter.<br />Interview Better.<br /><span className="text-coral">Get Hired.</span></p>
          <ul className="mt-8 space-y-3 text-cream/85">
            {points.map((point) => (
              <li key={point} className="flex items-center gap-3">
                <span className="inline-flex size-6 items-center justify-center rounded-full bg-sage/30"><Check className="size-3.5" aria-hidden="true" /></span>
                {point}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-cream/60">InterviewPrep AI · Powered by Next.js, Neon PostgreSQL &amp; Google Gemini.</p>
      </aside>
      <main className="flex flex-col justify-center px-4 py-10 sm:px-8">
        <div className="mx-auto w-full max-w-md">
          <Logo className="mb-8 lg:hidden" />
          <h1 className="text-3xl font-semibold text-foreground">{title}</h1>
          <p className="mt-2 text-muted-foreground">{description}</p>
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-6 text-center text-sm text-muted-foreground">{footer}</div>}
        </div>
      </main>
    </div>
  );
}
