import { Check } from "lucide-react";
import { PageHero, PublicLayout } from "@/layouts/PublicLayout";
import { PrimaryButton, SecondaryButton } from "@/components/common";
import { featureIcons } from "@/components/landing/icons";
import { features } from "@/data/siteContent";

export const metadata = {
  title: "Features",
  description: "AI question generation, mock interviews, answer evaluation, personalized feedback, analytics and interview history.",
};

export default function FeaturesPage() {
  return (
    <PublicLayout>
      <PageHero eyebrow="Features" title="Six tools, one complete practice routine" description="Each feature covers one stage of preparing for an interview — together they take you from first question to measurable improvement." />
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="grid gap-6 md:grid-cols-2">
          {features.map((feature, index) => {
            const Icon = featureIcons[feature.icon];
            return (
              <article key={feature.title} className="flex flex-col rounded-3xl border bg-card p-7 shadow-soft transition-shadow duration-200 hover:shadow-lift">
                <div className="flex items-center justify-between">
                  <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-forest text-cream"><Icon className="size-6" aria-hidden="true" /></span>
                  <span className="font-display text-3xl font-semibold text-peach">0{index + 1}</span>
                </div>
                <h2 className="mt-6 text-2xl font-semibold text-foreground">{feature.title}</h2>
                <p className="mt-3 flex-1 leading-relaxed text-muted-foreground">{feature.long}</p>
                <ul className="mt-6 space-y-2 border-t pt-5 text-sm text-foreground">
                  {feature.points.map((point) => (
                    <li key={point} className="flex items-center gap-2.5">
                      <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-sage/40"><Check className="size-3" aria-hidden="true" /></span>
                      {point}
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
        <div className="mt-14 flex flex-col items-center gap-3 rounded-3xl bg-accent px-6 py-10 text-center sm:flex-row sm:justify-between sm:text-left">
          <div>
            <h2 className="text-2xl font-semibold text-foreground">Ready to try your first mock interview?</h2>
            <p className="mt-1 text-foreground/80">It takes less than a minute to set one up.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <PrimaryButton to="/register">Start Practicing</PrimaryButton>
            <SecondaryButton to="/contact">Ask a question</SecondaryButton>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
