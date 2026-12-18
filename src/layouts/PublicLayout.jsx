import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { PublicFooter } from "@/components/layout/PublicFooter";

export function PublicLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">
        Skip to content
      </a>
      <PublicNavbar />
      <main id="main" className="flex-1">{children}</main>
      <PublicFooter />
    </div>
  );
}

/** Centered section wrapper used across the public pages. */
export function Section({ id, eyebrow, title, description, children, className = "", tone = "plain" }) {
  const tones = { plain: "", soft: "bg-muted/70", white: "bg-card" };
  return (
    <section id={id} className={`${tones[tone]} ${className}`}>
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        {(title || eyebrow) && (
          <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-14">
            {eyebrow && <p className="eyebrow mb-3 text-coral">{eyebrow}</p>}
            {title && <h2 className="text-3xl font-semibold text-foreground sm:text-4xl">{title}</h2>}
            {description && <p className="mt-4 text-base text-muted-foreground sm:text-lg">{description}</p>}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}

/** Page title band for the inner public pages. */
export function PageHero({ eyebrow, title, description }) {
  return (
    <div className="border-b bg-muted/70">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <p className="eyebrow mb-3 text-coral">{eyebrow}</p>
        <h1 className="max-w-3xl text-4xl font-semibold text-foreground sm:text-5xl">{title}</h1>
        <p className="mt-5 max-w-2xl text-base text-muted-foreground sm:text-lg">{description}</p>
      </div>
    </div>
  );
}
