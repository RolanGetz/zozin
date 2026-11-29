"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { ThemeSwitcher } from "@/components/theme-switcher"

const NAV = [
  { href: "/oefenen", label: "Oefenen" },
  { href: "/lijst", label: "Lijst" },
]

export function SiteHeader() {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-14 w-full max-w-4xl items-center gap-1 px-4">
        <Link href="/" className="mr-3 flex items-center gap-2 font-semibold tracking-tight">
          <Image src="/icons/icon-192.png" alt="" width={28} height={28} className="rounded-[7px]" priority />
          <span className="hidden sm:inline">
            Zo<span className="text-primary">Zin</span>
          </span>
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          {NAV.map(({ href, label }) => {
            const active = pathname === href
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
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {label}
              </Link>
            )
          })}
        </nav>
        <div className="ml-auto">
          <ThemeSwitcher />
        </div>
      </div>
    </header>
  )
}
