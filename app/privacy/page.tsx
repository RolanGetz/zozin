import type { Metadata } from "next"
import Link from "next/link"
import { PROSE } from "@/lib/prose"
import { SITE } from "@/lib/site"

export const metadata: Metadata = {
  title: "Privacy",
  description: "Welke gegevens ZoZin verwerkt (bijna niets) en hoe. Privacy policy in English included.",
  alternates: { canonical: "/privacy" },
}

function Contact() {
  return <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>
}

export default function PrivacyPage() {
  return (
    <article className={PROSE}>
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Privacy</h1>
        <p className="text-sm text-muted-foreground">Laatst bijgewerkt / last updated: {SITE.privacyUpdated}</p>
      </header>

      <section lang="nl" className="space-y-3">
        <p>
          {SITE.name} is een gratis, niet-commercieel hobbyproject om Nederlandse sterke werkwoorden te oefenen.
          Er zijn geen accounts, geen advertenties en geen tracking-cookies. We verkopen of delen geen gegevens.
        </p>
        <h2>Welke gegevens, waarvoor en hoe lang</h2>
        <ul>
          <li>
            <strong>In je eigen browser</strong> (localStorage): je selectie, de volgorde, je fouten en het thema. Doel:
            je voortgang onthouden. Dit verlaat je apparaat niet en blijft staan tot je de sitegegevens van je browser
            wist.
          </li>
          <li>
            <strong>Bezoekersstatistieken</strong> via Vercel Web Analytics: zonder cookies, alleen totalen zoals het
            aantal bezoeken per pagina. Doel: zien welke pagina&apos;s gebruikt worden.
          </li>
          <li>
            <strong>Technische gegevens</strong> bij elk verzoek, zoals IP-adres, tijdstip en opgevraagde pagina. Doel:
            beveiliging, misbruik beperken (maximaal aantal verzoeken per minuut per IP-adres) en foutopsporing. Wij
            bewaren deze gegevens zelf niet; onze hostingprovider Vercel verwijdert de logs automatisch na korte tijd.
          </li>
          <li>
            <strong>In ChatGPT en Claude</strong> ontvangt onze server alleen wat nodig is om een oefening te tonen en te
            controleren: welke werkwoorden, je antwoorden en het gekozen hulpwerkwoord. Dit wordt niet opgeslagen en niet
            aan een persoon gekoppeld. We lezen je gesprek, geheugen of bestanden niet.
          </li>
        </ul>
        <h2>Ontvangers</h2>
        <ul>
          <li>Vercel Inc. host de website en de server (verwerker).</li>
          <li>
            OpenAI of Anthropic, als je {SITE.name} in ChatGPT of Claude gebruikt: het gesprek valt onder hun eigen
            privacybeleid.
          </li>
        </ul>
        <h2>Jouw keuzes</h2>
        <p>
          Je kunt je opgeslagen voortgang op elk moment wissen via de instellingen van je browser. Omdat er geen account
          is, bewaren wij niets dat we aan jou kunnen koppelen. Vragen of een verzoek over je gegevens: <Contact />. Zie
          ook <Link href="/voorwaarden">Voorwaarden</Link> en <Link href="/hulp">Hulp</Link>.
        </p>
      </section>

      <hr />

      <section lang="en" className="space-y-3">
        <h2 className="mt-0!">Privacy policy (English)</h2>
        <p>
          {SITE.name} is a free, non-commercial hobby project for practising Dutch strong verbs. There are no accounts,
          no ads and no tracking cookies. We do not sell or share data.
        </p>
        <h2>What data, why, and for how long</h2>
        <ul>
          <li>
            <strong>In your own browser</strong> (localStorage): your selection, order, mistakes and theme. Purpose:
            remember your progress. It never leaves your device and stays until you clear your browser&apos;s site data.
          </li>
          <li>
            <strong>Visitor statistics</strong> via Vercel Web Analytics: cookieless, aggregate counts only, such as
            visits per page. Purpose: see which pages are used.
          </li>
          <li>
            <strong>Technical data</strong> with every request, such as IP address, time and requested page. Purpose:
            security, abuse prevention (a maximum number of requests per minute per IP address) and debugging. We do not
            store this data ourselves; our host Vercel deletes its logs automatically after a short period.
          </li>
          <li>
            <strong>In ChatGPT and Claude</strong> our server only receives what it needs to show and check an exercise:
            verb ids, your answers and the chosen auxiliary. It is not stored and not linked to a person. We do not read
            your conversation, memory or files.
          </li>
        </ul>
        <h2>Recipients</h2>
        <ul>
          <li>Vercel Inc. hosts the website and the server (processor).</li>
          <li>
            OpenAI or Anthropic, when you use {SITE.name} in ChatGPT or Claude: the conversation is governed by their own
            privacy policy.
          </li>
        </ul>
        <h2>Your choices</h2>
        <p>
          You can delete your saved progress at any time in your browser settings. Because there is no account, we keep
          nothing we could link to you. Questions or data requests: <Contact />. See also the{" "}
          <Link href="/voorwaarden">terms of use</Link> and <Link href="/hulp">support</Link>.
        </p>
      </section>
    </article>
  )
}
