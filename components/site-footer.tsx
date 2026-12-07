import Link from "next/link"
import { SITE } from "@/lib/site"

type FooterLink = { href: string; label: string; external?: boolean }

const GROUPS: { title: string; links: FooterLink[] }[] = [
  {
    title: "Oefenen",
    links: [
      { href: "/oefenen", label: "Oefenen" },
      { href: "/lijst", label: "Lijst" },
      { href: "/klinkerwisseling", label: "Klinkerwisseling" },
      { href: "/chat", label: "In ChatGPT en Claude" },
    ],
  },
  {
    title: "Over ZoZin",
    links: [
      { href: "/hulp", label: "Hulp en contact" },
      { href: "/privacy", label: "Privacy" },
      { href: "/voorwaarden", label: "Voorwaarden" },
    ],
  },
  {
    title: "Ook op",
    links: [
      { href: SITE.repoUrl, label: "GitHub", external: true },
      // Backlink required by the awesome-remote-mcp-servers list.
      { href: SITE.glamaUrl, label: "Glama (MCP)", external: true },
    ],
  },
]

const LINK = "hover:text-foreground hover:underline"

export function SiteFooter() {
  return (
    <footer className="border-t print:hidden">
      <div className="mx-auto grid w-full max-w-4xl grid-cols-3 gap-x-4 gap-y-6 px-4 py-6 text-sm text-muted-foreground sm:grid-cols-4 sm:gap-x-6 sm:py-10">
        <div className="hidden space-y-1 sm:block">
          <p className="font-semibold tracking-tight text-foreground">
            Zo<span className="text-brand-red">Zin</span>
          </p>
          <p>Gratis, zonder account en open source.</p>
        </div>
        {GROUPS.map(group => (
          <nav key={group.title} aria-label={group.title} className="space-y-2">
            <p className="font-medium text-foreground">{group.title}</p>
            <ul className="space-y-1.5">
              {group.links.map(({ href, label, external }) => (
                <li key={href}>
                  {external ? (
                    <a href={href} target="_blank" rel="noopener" className={LINK}>
                      {label}
                    </a>
                  ) : (
                    <Link href={href} className={LINK}>
                      {label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  )
}
