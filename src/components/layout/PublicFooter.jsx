import Link from "next/link";
import { Github, Linkedin, Mail, MapPin, Phone, Twitter } from "lucide-react";
import { Logo } from "@/components/common";
import { publicNav } from "@/config/navigation";
import { contactInfo } from "@/data/siteContent";

const socials = [
  { label: "LinkedIn", icon: Linkedin, href: "https://www.linkedin.com" },
  { label: "X / Twitter", icon: Twitter, href: "https://x.com" },
  { label: "GitHub", icon: Github, href: "https://github.com" },
];

export function PublicFooter() {
  const linkClass = "text-sm text-cream/75 transition-colors hover:text-cream";
  return (
    <footer className="bg-forest text-cream">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Logo onDark />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/75">
            AI-powered interview practice for students, fresh graduates and job seekers.
          </p>
          <div className="mt-5 flex gap-2">
            {socials.map(({ label, icon: Icon, href }) => (
              <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label}
                className="inline-flex size-9 items-center justify-center rounded-full border border-sage/40 text-cream/80 transition-colors hover:bg-deep-sage hover:text-cream">
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>
        <div>
          <h2 className="font-sans text-sm font-semibold tracking-normal text-peach">Explore</h2>
          <ul className="mt-4 space-y-2.5">
            {publicNav.map((item) => (
              <li key={item.to}><Link href={item.to} className={linkClass}>{item.title}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-sans text-sm font-semibold tracking-normal text-peach">Account</h2>
          <ul className="mt-4 space-y-2.5">
            <li><Link href="/login" className={linkClass}>Login</Link></li>
            <li><Link href="/register" className={linkClass}>Create an account</Link></li>
            <li><Link href="/dashboard" className={linkClass}>Dashboard</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="font-sans text-sm font-semibold tracking-normal text-peach">Contact</h2>
          <ul className="mt-4 space-y-3 text-sm text-cream/75">
            <li className="flex gap-2.5"><Mail className="mt-0.5 size-4 shrink-0 text-sage" />{contactInfo.email}</li>
            <li className="flex gap-2.5"><Phone className="mt-0.5 size-4 shrink-0 text-sage" />{contactInfo.phone}</li>
            <li className="flex gap-2.5"><MapPin className="mt-0.5 size-4 shrink-0 text-sage" />{contactInfo.address}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-sage/25">
        <div className="mx-auto flex max-w-6xl items-center justify-center px-4 py-5 text-center text-xs text-cream/60 sm:px-6">
          <p>© 2026 InterviewPrep AI. Academic project.</p>
        </div>
      </div>
    </footer>
  );
}
