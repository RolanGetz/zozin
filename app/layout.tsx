import type { Metadata, Viewport } from "next"
import { Geist } from "next/font/google"
import { ThemeProvider } from "next-themes"
import Link from "next/link"
import { Analytics } from "@vercel/analytics/next"
import { SITE } from "@/lib/site"
import { SiteHeader } from "@/components/site-header"
import { ServiceWorker } from "@/components/service-worker"
import { Toaster } from "@/components/ui/sonner"
import "./globals.css"

const geist = Geist({ subsets: ["latin"], display: "swap", variable: "--font-geist-sans" })

// Absolute URLs for Open Graph etc.: always the canonical domain, except during local development.
const siteUrl = process.env.NODE_ENV === "production" ? SITE.url : "http://localhost:3000"

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "ZoZin — sterke werkwoorden oefenen",
    template: "%s · ZoZin",
  },
  description:
    "Gratis trainer voor onregelmatige (sterke) werkwoorden in het Nederlands: oefen de verleden tijd en het voltooid deelwoord.",
  applicationName: "ZoZin",
  appleWebApp: { capable: true, title: "ZoZin", statusBarStyle: "default" },
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fdfcfa" },
    { media: "(prefers-color-scheme: dark)", color: "#14161c" },
  ],
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="nl" className={geist.variable} suppressHydrationWarning>
      <body className="flex min-h-dvh flex-col font-sans">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <SiteHeader />
          <main className="mx-auto w-full max-w-4xl flex-1 px-4 pt-6 pb-16 sm:pt-10">{children}</main>
          <footer className="border-t print:hidden">
            <div className="mx-auto flex w-full max-w-4xl flex-wrap items-center gap-x-4 gap-y-1 px-4 py-6 text-sm text-muted-foreground">
              <span>© {SITE.name} · gratis en zonder account</span>
              <Link href="/chat" className="hover:text-foreground hover:underline">
                In ChatGPT en Claude
              </Link>
              <Link href="/privacy" className="hover:text-foreground hover:underline">
                Privacy
              </Link>
              <Link href="/voorwaarden" className="hover:text-foreground hover:underline">
                Voorwaarden
              </Link>
              <Link href="/hulp" className="hover:text-foreground hover:underline">
                Hulp en contact
              </Link>
            </div>
          </footer>
          <Toaster position="top-center" />
        </ThemeProvider>
        <ServiceWorker />
        <Analytics />
      </body>
    </html>
  )
}
