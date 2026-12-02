import type { Metadata } from "next"
import Link from "next/link"
import { PROSE } from "@/lib/prose"
import { SITE } from "@/lib/site"

export const metadata: Metadata = {
  title: "Hulp",
  description: "Hulp en contact voor ZoZin, op de website en in ChatGPT en Claude. Support in English included.",
  alternates: { canonical: "/hulp" },
}

const ISSUES = `${SITE.repoUrl}/issues`

function Mail() {
  return <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>
}

export default function SupportPage() {
  return (
    <article className={PROSE}>
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Hulp</h1>
        <p className="text-lg text-muted-foreground">
          Mail ons op <Mail />. We antwoorden meestal binnen een paar dagen.
        </p>
      </header>

      <section lang="nl" className="space-y-3">
        <h2>Veelgestelde vragen</h2>
        <ul>
          <li>
            <strong>Een vorm klopt niet of een werkwoord ontbreekt.</strong> Mail het ons of open een{" "}
            <a href={ISSUES}>issue op GitHub</a>.
          </li>
          <li>
            <strong>De trainer verschijnt niet in ChatGPT of Claude.</strong> Controleer of de connector is toegevoegd
            met het adres van de pagina <Link href="/chat">In ChatGPT en Claude</Link> en start een nieuwe chat. Op
            sommige apps of abonnementen worden interactieve apps niet getoond; de assistent overhoort je dan in de chat.
          </li>
          <li>
            <strong>Mijn fouten zijn weg.</strong> Ze staan alleen in je browser. Na het wissen van de sitegegevens of in
            een andere browser zijn ze er niet.
          </li>
          <li>
            <strong>Fouten uit ChatGPT of Claude bewaren.</strong> Kies aan het einde van een oefening &quot;Bewaar
            fouten op de website&quot;; ze komen dan bij &quot;Mijn fouten&quot; op deze site.
          </li>
        </ul>
        <p>
          Zie ook <Link href="/privacy">Privacy</Link> en <Link href="/voorwaarden">Voorwaarden</Link>.
        </p>
      </section>

      <hr />

      <section lang="en" className="space-y-3">
        <h2 className="mt-0!">Support (English)</h2>
        <p>
          E-mail <Mail />; we usually answer within a few days. Bugs and wrong verb forms can also be reported as a{" "}
          <a href={ISSUES}>GitHub issue</a>.
        </p>
        <ul>
          <li>
            <strong>The trainer does not appear in ChatGPT or Claude.</strong> Check that the connector uses the address
            on the <Link href="/chat">ChatGPT and Claude page</Link> and start a new chat. Where a client cannot show
            interactive apps, the assistant quizzes you in the chat instead.
          </li>
          <li>
            <strong>My mistakes are gone.</strong> They are stored only in your browser; clearing site data or using
            another browser starts empty.
          </li>
          <li>
            <strong>Keeping mistakes from ChatGPT or Claude.</strong> At the end of a set, choose &quot;Bewaar fouten op
            de website&quot; to add them to &quot;Mijn fouten&quot; on this site.
          </li>
        </ul>
      </section>
    </article>
  )
}
