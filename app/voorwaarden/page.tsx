import type { Metadata } from "next"
import Link from "next/link"
import { PROSE } from "@/lib/prose"
import { SITE } from "@/lib/site"

export const metadata: Metadata = {
  title: "Voorwaarden",
  description: "Gebruiksvoorwaarden van ZoZin. Terms of use in English included.",
  alternates: { canonical: "/voorwaarden" },
}

export default function TermsPage() {
  return (
    <article className={PROSE}>
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Voorwaarden</h1>
        <p className="text-sm text-muted-foreground">Laatst bijgewerkt / last updated: {SITE.privacyUpdated}</p>
      </header>

      <section lang="nl" className="space-y-3">
        <ul>
          <li>
            {SITE.name} is gratis en zonder account te gebruiken, op de website en als app in ChatGPT en Claude.
          </li>
          <li>
            We doen ons best om de werkwoordsvormen correct te houden, maar {SITE.name} wordt aangeboden zoals het is,
            zonder garantie. Gebruik het als oefenhulp, niet als officiële bron.
          </li>
          <li>
            Gebruik de server (<code>/api/mcp</code>) niet om hem te overbelasten of te misbruiken. Er geldt een maximum
            aantal verzoeken per minuut.
          </li>
          <li>
            De broncode is open source onder de{" "}
            <a href={`${SITE.repoUrl}/blob/main/LICENSE`}>MIT-licentie</a>.
          </li>
          <li>
            We kunnen {SITE.name} op elk moment aanpassen of stoppen. Hoe we met gegevens omgaan staat in het{" "}
            <Link href="/privacy">privacybeleid</Link>.
          </li>
          <li>
            Vragen: <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>.
          </li>
        </ul>
      </section>

      <hr />

      <section lang="en" className="space-y-3">
        <h2 className="mt-0!">Terms of use (English)</h2>
        <ul>
          <li>{SITE.name} is free to use without an account, on the website and as an app in ChatGPT and Claude.</li>
          <li>
            We do our best to keep the verb forms correct, but {SITE.name} is provided as is, without warranty. Use it as
            a practice aid, not as an official reference.
          </li>
          <li>
            Do not overload or abuse the server (<code>/api/mcp</code>). A maximum number of requests per minute applies.
          </li>
          <li>
            The source code is open source under the{" "}
            <a href={`${SITE.repoUrl}/blob/main/LICENSE`}>MIT licence</a>.
          </li>
          <li>
            We may change or discontinue {SITE.name} at any time. How we handle data is described in the{" "}
            <Link href="/privacy">privacy policy</Link>.
          </li>
          <li>
            Questions: <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>.
          </li>
        </ul>
      </section>
    </article>
  )
}
