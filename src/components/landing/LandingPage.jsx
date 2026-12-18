"use client";

import { ArrowRight, Check, Quote } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { PublicLayout, Section } from "@/layouts/PublicLayout";
import { PrimaryButton, SecondaryButton, DemoBadge } from "@/components/common";
import { InterviewPreview } from "./InterviewPreview";
import { featureIcons } from "./icons";
import { benefits, demoStats, faqs, features, sampleTestimonials, steps } from "@/data/siteContent";

export function LandingPage() {
  return (
    <PublicLayout>
      {/* Hero */}
      <section className="overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:pb-28 lg:pt-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border bg-card px-3.5 py-1.5 text-xs font-semibold text-foreground shadow-soft">
              <span className="size-2 rounded-full bg-coral" /> AI-powered interview preparation
            </p>
            <h1 className="mt-6 text-[2.6rem] font-semibold leading-[1.05] text-foreground sm:text-6xl">
              Prepare Smarter. Interview Better. <span className="text-coral">Get Hired.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Practise realistic mock interviews built for your field and target role, get instant feedback on every answer, and watch your confidence grow session by session.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <PrimaryButton to="/register" size="lg">Start Practicing <ArrowRight /></PrimaryButton>
              <SecondaryButton to="/features" size="lg">Explore Features</SecondaryButton>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              {["Technical, HR & behavioural", "Feedback on every answer", "Track your progress"].map((item) => (
                <li key={item} className="inline-flex items-center gap-2"><Check className="size-4 text-deep-sage" />{item}</li>
              ))}
            </ul>
          </div>
          <div className="px-2 pb-8 sm:px-6"><InterviewPreview /></div>
        </div>
      </section>

      {/* Statistics */}
      <section className="bg-forest text-cream">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <dl className="grid grid-cols-2 gap-8 lg:grid-cols-4">
            {demoStats.map((stat) => (
              <div key={stat.label}>
                <dt className="text-sm text-cream/70">{stat.label}</dt>
                <dd className="mt-1 font-display text-4xl font-semibold text-peach">{stat.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 text-xs text-cream/60">Illustrative demo figures for this academic project — not real usage data.</p>
        </div>
      </section>

      {/* Features */}
      <Section id="features" eyebrow="Features" title="Everything you need to walk in prepared" description="From the first question to your final score, each step is designed to make practice feel like the real thing.">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = featureIcons[feature.icon];
            return (
              <article key={feature.title} className="group rounded-2xl border bg-card p-6 shadow-soft transition-all duration-200 hover:-translate-y-1 hover:shadow-lift">
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-secondary text-foreground transition-colors group-hover:bg-forest group-hover:text-cream">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-xl font-semibold text-foreground">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{feature.short}</p>
              </article>
            );
          })}
        </div>
        <div className="mt-10 text-center">
          <SecondaryButton to="/features">See all features in detail <ArrowRight /></SecondaryButton>
        </div>
      </Section>

      {/* How it works */}
      <Section id="how-it-works" tone="soft" eyebrow="How it works" title="Four steps from nervous to ready">
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <li key={step.title} className="relative rounded-2xl border bg-card p-6 shadow-soft">
              <span className="font-display text-5xl font-semibold text-terracotta">0{index + 1}</span>
              <h3 className="mt-4 text-lg font-semibold text-foreground">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* Benefits */}
      <Section id="benefits">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="eyebrow mb-3 text-coral">Why it works</p>
            <h2 className="text-3xl font-semibold text-foreground sm:text-4xl">Practice that feels like the interview — without the pressure</h2>
            <p className="mt-4 text-base text-muted-foreground sm:text-lg">
              Most candidates only hear their answers out loud on the day itself. InterviewPrep AI gives you as many rehearsals as you need, with honest feedback each time.
            </p>
            <div className="mt-8"><PrimaryButton to="/register">Create your free account</PrimaryButton></div>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {benefits.map((benefit, index) => (
              <li key={benefit.title} className={`rounded-2xl p-6 ${index % 3 === 0 ? "bg-forest text-cream" : "border bg-card text-foreground shadow-soft"}`}>
                <h3 className="text-lg font-semibold">{benefit.title}</h3>
                <p className={`mt-2 text-sm leading-relaxed ${index % 3 === 0 ? "text-cream/80" : "text-muted-foreground"}`}>{benefit.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* Testimonials */}
      <Section id="testimonials" tone="soft" eyebrow="Sample testimonials" title="What practising could sound like" description="These are sample quotes written for the demo, not statements from real customers.">
        <div className="grid gap-5 md:grid-cols-3">
          {sampleTestimonials.map((item) => (
            <figure key={item.name} className="flex flex-col rounded-2xl border bg-card p-6 shadow-soft">
              <div className="flex items-center justify-between">
                <Quote className="size-7 text-terracotta" aria-hidden="true" />
                <DemoBadge>Sample</DemoBadge>
              </div>
              <blockquote className="mt-4 flex-1 text-base leading-relaxed text-foreground">“{item.quote}”</blockquote>
              <figcaption className="mt-5 border-t pt-4 text-sm">
                <span className="font-semibold text-foreground">{item.name}</span>
                <span className="block text-muted-foreground">{item.role}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </Section>

      {/* FAQ */}
      <Section id="faq" eyebrow="FAQ" title="Frequently asked questions">
        <Accordion type="single" collapsible className="mx-auto max-w-3xl rounded-2xl border bg-card px-5 shadow-soft sm:px-6">
          {faqs.map((faq, index) => (
            <AccordionItem key={faq.q} value={`faq-${index}`} className="last:border-0">
              <AccordionTrigger className="py-5 text-left text-base font-semibold text-foreground hover:no-underline">{faq.q}</AccordionTrigger>
              <AccordionContent className="pb-5 text-base leading-relaxed text-muted-foreground">{faq.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Section>

      {/* Closing call to action */}
      <section className="px-4 pb-20 sm:px-6">
        <div className="mx-auto max-w-6xl rounded-3xl bg-forest px-6 py-14 text-center text-cream sm:px-12">
          <h2 className="mx-auto max-w-2xl text-3xl font-semibold sm:text-4xl">Your next interview starts with one practice session</h2>
          <p className="mx-auto mt-4 max-w-xl text-cream/80">Set up a mock interview in under a minute and see where you stand today.</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <PrimaryButton to="/register" size="lg" variant="highlight">Start Practicing <ArrowRight /></PrimaryButton>
            <SecondaryButton to="/login" size="lg" className="border-sage/50 bg-transparent text-cream hover:bg-deep-sage hover:border-sage">I already have an account</SecondaryButton>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
