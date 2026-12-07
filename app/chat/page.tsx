import type { Metadata } from "next"
import Link from "next/link"
import { BookOpen, Dumbbell, MessageSquare, ShieldCheck } from "lucide-react"
import { CopyField } from "@/components/copy-field"
import { SITE } from "@/lib/site"

export const metadata: Metadata = {
  title: "In ChatGPT en Claude",
  description:
    "Oefen sterke werkwoorden direct in ChatGPT of Claude met de interactieve ZoZin-trainer. Practise Dutch strong verbs inside ChatGPT and Claude.",
  alternates: { canonical: "/chat" },
}

const CONNECTOR_URL = `${SITE.url}/api/mcp`

const EXAMPLES_NL = [
  "Laat me 10 sterke werkwoorden op B1-niveau oefenen met ZoZin.",
  "Wat is de verleden tijd van zwemmen?",
  "Oefen met mij de werkwoorden gaan, zijn en lopen.",
]

const EXAMPLES_EN = [
  "Help me practise Dutch strong verbs, B1, 5 verbs.",
  "What is the past participle of vriezen?",
  "Let me practise breken, vriezen and zweren in alphabetical order.",
]

export default function ChatPage() {
  return (
    <article className="mx-auto max-w-2xl space-y-12 leading-relaxed">
      <header className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight text-balance">
          {SITE.name} in <span className="text-primary-text">ChatGPT en Claude</span>
        </h1>
        <p className="text-lg text-pretty text-muted-foreground">
          Oefen de sterke werkwoorden zonder de chat te verlaten. Je typt de antwoorden in een interactieve trainer,
          de assistent helpt met uitleg.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        <Point icon={<Dumbbell />} title="Trainer in de chat">
          Verleden tijd, voltooid deelwoord en hulpwerkwoord, met directe controle.
        </Point>
        <Point icon={<BookOpen />} title="Opzoeken">
          Vraag de vormen van een werkwoord; ook homoniemen zoals zweren.
        </Point>
        <Point icon={<ShieldCheck />} title="Zonder account">
          Er wordt niets over jou opgeslagen. Fouten bewaar je in je eigen browser.
        </Point>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Toevoegen</h2>
        <p className="text-muted-foreground">Het adres van de ZoZin-connector (MCP-server):</p>
        <CopyField value={CONNECTOR_URL} label="Connector-adres" />
        <ol className="list-decimal space-y-2 pl-5">
          <li>
            <strong>Claude</strong>: Settings → Connectors → <em>Add custom connector</em>. Naam: ZoZin, URL: het
            adres hierboven. Geen login nodig.
          </li>
          <li>
            <strong>ChatGPT</strong>: zoek ZoZin in de apps zodra de app gepubliceerd is. Tot dan kun je het adres
            toevoegen via Settings → Apps → Advanced settings → Developer mode.
          </li>
          <li>Start een nieuwe chat en vraag om te oefenen.</li>
        </ol>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Voorbeelden</h2>
        <Examples items={EXAMPLES_NL} />
      </section>

      <section lang="en" className="space-y-4 border-t pt-10">
        <h2 className="text-xl font-semibold">In English</h2>
        <p>
          {SITE.name} is a free, non-commercial trainer for Dutch strong (irregular) verbs. As a ChatGPT app or Claude
          connector it opens an interactive trainer in the chat: the user types the past tense singular and plural,
          the past participle and chooses <em>hebben</em> or <em>zijn</em>; the server checks the answer.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>Tools</strong> (all read-only): <code>start_practice</code>, <code>check_answer</code>,{" "}
            <code>get_verb</code>, <code>list_verbs</code>.
          </li>
          <li>
            <strong>Connector URL</strong>: <code>{CONNECTOR_URL}</code>, no authentication.
          </li>
          <li>
            <strong>Data</strong>: no accounts, no personal data stored. See the{" "}
            <Link href="/privacy" className="text-primary-text underline-offset-4 hover:underline">
              privacy policy
            </Link>
            .
          </li>
          <li>
            <strong>Support</strong>:{" "}
            <a href={`mailto:${SITE.contactEmail}`} className="text-primary-text underline-offset-4 hover:underline">
              {SITE.contactEmail}
            </a>
          </li>
        </ul>
        <h3 className="font-semibold">Example prompts</h3>
        <Examples items={EXAMPLES_EN} />
      </section>
    </article>
  )
}

function Point({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2 rounded-xl border bg-card p-4">
      <div className="grid size-9 place-items-center rounded-lg bg-accent text-accent-foreground [&_svg]:size-4.5">
        {icon}
      </div>
      <p className="font-medium">{title}</p>
      <p className="text-sm text-muted-foreground">{children}</p>
    </div>
  )
}

function Examples({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2">
      {items.map(text => (
        <li key={text} className="flex gap-2 rounded-lg border bg-card px-3 py-2 text-sm">
          <MessageSquare className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          <span>{text}</span>
        </li>
      ))}
    </ul>
  )
}
