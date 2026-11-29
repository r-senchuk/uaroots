"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { cn } from "@/lib/utils";

const nav = [
  { label: "Маршрути", href: "/routes/" },
  { label: "Посилки", href: "/packages/" },
  { label: "Про UARoute", href: "/about/" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const updateHeight = () => {
      document.documentElement.style.setProperty("--header-height", `${header.offsetHeight}px`);
    };
    const observer = new ResizeObserver(updateHeight);
    observer.observe(header);
    updateHeight();
    return () => {
      observer.disconnect();
      document.documentElement.style.removeProperty("--header-height");
    };
  }, []);

  return (
    <header ref={headerRef} className="sticky top-0 z-40 border-b border-border-strong bg-background/95 backdrop-blur">
      <div className="container-page flex min-h-[4.5rem] flex-wrap items-center justify-between gap-3 py-3">
        <Link
          href="/"
          aria-label="UARoute — на головну"
          className="inline-flex min-h-11 max-w-full min-w-0 items-center"
          onNavigate={(event) => {
            setOpen(false);
            if (pathname === "/") {
              event.preventDefault();
              window.scrollTo({ top: 0, left: 0, behavior: "instant" });
            }
          }}
        >
          <Logo />
        </Link>

        <div className="flex shrink-0 items-center gap-2 sm:gap-6">
          <nav aria-label="Головна навігація" className="hidden items-center gap-8 sm:flex">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "inline-flex min-h-11 items-center text-sm font-medium transition-colors hover:text-foreground",
                  pathname.startsWith(item.href) ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <ThemeToggle />

          <button
            type="button"
            className="inline-flex size-11 shrink-0 items-center justify-center border border-border-strong bg-surface/75 transition-colors hover:bg-secondary sm:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Закрити меню" : "Відкрити меню"}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <nav
          id="mobile-nav"
          aria-label="Мобільна навігація"
          className="border-t border-border bg-background sm:hidden"
        >
          <ul className="container-page flex flex-col py-2">
            {nav.map((item) => (
              <li key={item.href} className="rule-hair first:border-t-0">
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="inline-flex min-h-11 items-center py-4 font-display text-xl text-foreground"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
