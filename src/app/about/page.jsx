import { Bot, Compass, Eye, GraduationCap, Target } from "lucide-react";
import { PageHero, PublicLayout, Section } from "@/layouts/PublicLayout";
import { PrimaryButton } from "@/components/common";

export const metadata = {
  title: "About",
  description: "Why InterviewPrep AI exists, our mission and vision, and how AI supports interview preparation.",
};

const reasons = [
  { icon: GraduationCap, title: "Graduates rarely get to rehearse", text: "University teaches the subject, but not how to explain it under pressure in thirty minutes." },
  { icon: Compass, title: "Feedback is hard to find", text: "Mentors and career offices are stretched. Most candidates never learn why an answer fell flat." },
  { icon: Target, title: "Every role asks different questions", text: "Generic question lists miss what a data analyst or frontend developer is really asked." },
];

const aiSupport = [
  { title: "Tailored questions", text: "Question sets are generated around your field, target role, experience level and chosen difficulty." },
  { title: "Consistent evaluation", text: "Every answer is scored against the same five criteria, so progress is measured fairly over time." },
  { title: "Specific, kind feedback", text: "Strengths, weaknesses and an improved sample answer show what to change — not just a number." },
  { title: "Human oversight", text: "Reviewers check question quality and can add their own feedback to selected sessions." },
];

export default function AboutPage() {
  return (
    <PublicLayout>
      <PageHero eyebrow="About" title="Helping every candidate walk in prepared" description="InterviewPrep AI is an AI-powered practice platform for university students, fresh graduates and job seekers who want to turn interview nerves into structured, confident answers." />

      <Section>
        <div className="grid gap-5 md:grid-cols-2">
          <article className="rounded-3xl bg-forest p-8 text-cream">
            <Target className="size-8 text-coral" aria-hidden="true" />
            <h2 className="mt-5 text-2xl font-semibold">Our mission</h2>
            <p className="mt-3 leading-relaxed text-cream/85">To make high-quality interview practice available to every student, whenever they need it, regardless of their network or budget.</p>
          </article>
          <article className="rounded-3xl border bg-accent p-8 text-foreground">
            <Eye className="size-8 text-forest" aria-hidden="true" />
            <h2 className="mt-5 text-2xl font-semibold">Our vision</h2>
            <p className="mt-3 leading-relaxed text-foreground/85">A world where landing a first job depends on what you can do — not on how many interviews you have already sat through.</p>
          </article>
        </div>
      </Section>

      <Section tone="soft" eyebrow="Why we exist" title="The gap between knowing and explaining">
        <div className="grid gap-5 md:grid-cols-3">
          {reasons.map(({ icon: Icon, title, text }) => (
            <article key={title} className="rounded-2xl border bg-card p-6 shadow-soft">
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-secondary"><Icon className="size-5" aria-hidden="true" /></span>
              <h3 className="mt-5 text-xl font-semibold text-foreground">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section>
        <div className="grid items-start gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-forest text-cream"><Bot className="size-6" aria-hidden="true" /></span>
            <h2 className="mt-5 text-3xl font-semibold text-foreground sm:text-4xl">How AI supports your preparation</h2>
            <p className="mt-4 text-base text-muted-foreground sm:text-lg">AI does the heavy lifting of writing questions and assessing answers, so you can spend your time on the part that matters: practising.</p>
            <div className="mt-8"><PrimaryButton to="/features">Explore the features</PrimaryButton></div>
          </div>
          <ol className="space-y-4">
            {aiSupport.map((item, index) => (
              <li key={item.title} className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 rounded-2xl border bg-card p-5 shadow-soft">
                <span className="font-display text-2xl font-semibold text-terracotta">0{index + 1}</span>
                <div>
                  <h3 className="font-sans text-base font-semibold tracking-normal text-foreground">{item.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Section>
    </PublicLayout>
  );
}
