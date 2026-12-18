"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Logo, PrimaryButton, SecondaryButton } from "@/components/common";
import { publicNav, homeForRole } from "@/config/navigation";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

export function PublicNavbar() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const pathname = usePathname();
  const linkClass = "rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground";
  const activeClass = "bg-secondary text-foreground";

  const actions = user ? (
    <PrimaryButton to={homeForRole(user.role)} size="sm">Go to dashboard</PrimaryButton>
  ) : (
    <>
      <SecondaryButton to="/login" size="sm" variant="ghost">Login</SecondaryButton>
      <PrimaryButton to="/register" size="sm">Get Started</PrimaryButton>
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {publicNav.map((item) => (
            <Link key={item.to} href={item.to} className={cn(linkClass, pathname === item.to && activeClass)}>
              {item.title}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">{actions}</div>
        <button
          type="button"
          className="inline-flex size-10 cursor-pointer items-center justify-center rounded-xl border bg-card text-foreground md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((current) => !current)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      {open && (
        <div className="border-t bg-background px-4 pb-5 pt-3 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {publicNav.map((item) => (
              <Link key={item.to} href={item.to} onClick={() => setOpen(false)}
                className={cn("rounded-xl px-3 py-2.5 text-base font-medium text-foreground hover:bg-secondary", pathname === item.to && activeClass)}>
                {item.title}
              </Link>
            ))}
          </nav>
          <div className="mt-4 grid grid-cols-2 gap-2 [&>*]:w-full">{actions}</div>
        </div>
      )}
    </header>
  );
}
