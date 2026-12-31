"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { SITE } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { ThemeSwitcher } from "@/components/theme-switcher";
import logo from "@/public/icons/icon-192.png";
import logoDark from "@/public/icons/icon-192-dark.png";

const NAV = [
  { href: "/oefenen", label: "Oefenen" },
  { href: "/lijst", label: "Lijst" },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-14 w-full max-w-4xl items-center gap-1 px-4">
        <Link
          href="/"
          // On mobile only the icon is visible, so the link needs its own name for screen readers.
          aria-label="ZoZin, startpagina"
          className="mr-3 flex items-center gap-2 font-semibold tracking-tight"
        >
          <Image
            src={logo}
            alt=""
            width={28}
            height={28}
            className="dark:hidden in-data-[season=holiday]:hidden"
            priority
          />
          <Image
            src={logoDark}
            alt=""
            width={28}
            height={28}
            className="hidden dark:not-in-data-[season=holiday]:block"
            priority
          />
          {/* Holiday logo for both themes; lib/season.ts decides when it shows. */}
          <Image
            src="/icons/logo-santa.svg"
            alt=""
            width={36}
            height={36}
            className="hidden in-data-[season=holiday]:block"
          />
          <span className="hidden text-foreground sm:inline">ZoZin</span>
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          {NAV.map(({ href, label }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-md px-3 py-1.5 font-medium transition-colors focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-none",
                  // Active tab looks the same with or without hover; only inactive tabs react to it.
                  active
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <Button variant="ghost" size="icon" asChild>
            <a
              href={SITE.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Broncode op GitHub"
              title="Broncode op GitHub"
            >
              <GitHubMark className="text-muted-foreground" />
            </a>
          </Button>
          <ThemeSwitcher />
        </div>
      </div>
    </header>
  );
}

/** GitHub's mark (lucide has no brand icons). */
function GitHubMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={cn("size-4", className)}
    >
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.91c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.4-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}
