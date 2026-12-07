import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Dumbbell, ListChecks, Smartphone } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { isB1 } from "@/core/verb"
import { verbs } from "@/data/verb-repository"

const b1Count = verbs.filter(isB1).length

// Title and description come from the root layout.
export const metadata: Metadata = { alternates: { canonical: "/" } }

export default function Home() {
  return (
    <div className="space-y-12">
      <section className="space-y-5 pt-4 text-center sm:pt-10">
        <p className="mx-auto w-fit rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
          {verbs.length} sterke werkwoorden · {b1Count} op B1-niveau
        </p>
        <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl">
          Leer de <span className="text-primary-text">sterke werkwoorden</span> zonder gedoe
        </h1>
        <p className="mx-auto max-w-xl text-lg text-pretty text-muted-foreground">
          Oefen de verleden tijd, het voltooid deelwoord en het juiste hulpwerkwoord. Gratis, zonder
          account, ook op je telefoon.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild size="lg">
            <Link href="/oefenen">
              Begin met oefenen <ArrowRight />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/lijst">Bekijk de lijst</Link>
          </Button>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <Feature
          icon={<Dumbbell />}
          title="Oefenen"
          text="Vul enkelvoud, meervoud en voltooid deelwoord in en kies hebben of zijn. Fouten komen later terug."
          href="/oefenen"
        />
        <Feature
          icon={<ListChecks />}
          title="Lijst"
          text="Alle werkwoorden in drie kolommen. Zoek, filter op B1 en verberg een kolom om jezelf te overhoren."
          href="/lijst"
        />
        <Feature
          icon={<Smartphone />}
          title="Als app"
          text="Zet ZoZin op je beginscherm via ‘Toevoegen aan beginscherm’. Werkt ook offline."
        />
      </section>
    </div>
  )
}

function Feature({
  icon,
  title,
  text,
  href,
}: {
  icon: React.ReactNode
  title: string
  text: string
  href?: string
}) {
  const card = (
    <Card className="h-full gap-3 transition-colors hover:border-primary/40">
      <CardHeader>
        <div className="mb-2 grid size-9 place-items-center rounded-lg bg-accent text-accent-foreground [&_svg]:size-5">
          {icon}
        </div>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <CardDescription className="leading-relaxed">{text}</CardDescription>
      </CardContent>
    </Card>
  )
  return href ? (
    <Link href={href} className="rounded-xl focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-none">
      {card}
    </Link>
  ) : (
    card
  )
}
