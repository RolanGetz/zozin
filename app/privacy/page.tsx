import type { Metadata } from "next"
import { SITE } from "@/lib/site"

export const metadata: Metadata = {
  title: "Privacy",
  description: "Welke gegevens ZoZin verwerkt (bijna niets) en hoe. Privacy policy in English included.",
}

function Contact() {
  return (
    <a href={`mailto:${SITE.contactEmail}`} className="font-medium text-primary underline-offset-4 hover:underline">
      {SITE.contactEmail}
    </a>
  )
}

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-2xl space-y-10 leading-relaxed [&_h2]:mt-8 [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-semibold [&_li]:mt-1 [&_ul]:list-disc [&_ul]:pl-5">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Privacy</h1>
        <p className="text-sm text-muted-foreground">Laatst bijgewerkt / last updated: {SITE.privacyUpdated}</p>
      </header>

      <section lang="nl" className="space-y-3">
        <p>
          {SITE.name} is een gratis, niet-commercieel hobbyproject om Nederlandse sterke werkwoorden te oefenen.
          Er zijn geen accounts, geen advertenties en geen tracking-cookies.
        </p>
        <h2>Wat we bewaren</h2>
        <ul>
          <li>
            <strong>Alleen in je eigen browser</strong> (localStorage): je eigen selectie, de volgorde, je fouten en het
            gekozen thema. Dit verlaat je apparaat niet; je wist het door de sitegegevens van je browser te wissen.
          </li>
          <li>
            <strong>Bezoekersstatistieken</strong> via Vercel Web Analytics: geanonimiseerd en zonder cookies, alleen
            totalen zoals het aantal bezoeken per pagina.
          </li>
          <li>
            <strong>Serverlogs</strong> van onze hostingprovider Vercel (o.a. IP-adres en tijdstip), kort bewaard voor
            beveiliging en foutopsporing.
          </li>
        </ul>
        <h2>ChatGPT en Claude</h2>
        <p>
          Als je {SITE.name} in ChatGPT of Claude gebruikt, ontvangt onze server alleen wat nodig is om een oefening te
          tonen en te controleren: welke werkwoorden, je antwoorden en het gekozen hulpwerkwoord. We slaan dit niet op en
          koppelen het niet aan een persoon. Het gesprek zelf valt onder het privacybeleid van OpenAI of Anthropic.
        </p>
        <h2>Contact</h2>
        <p>
          Vragen of een verzoek over je gegevens: <Contact />
        </p>
      </section>

      <hr />

      <section lang="en" className="space-y-3">
        <h2 className="mt-0!">Privacy policy (English)</h2>
        <p>
          {SITE.name} is a free, non-commercial hobby project for practising Dutch strong verbs. There are no accounts,
          no ads and no tracking cookies.
        </p>
        <h2>What is stored</h2>
        <ul>
          <li>
            <strong>Only in your own browser</strong> (localStorage): your custom selection, order, mistakes and theme.
            It never leaves your device; clearing your browser&apos;s site data removes it.
          </li>
          <li>
            <strong>Visitor statistics</strong> via Vercel Web Analytics: anonymised, cookieless, aggregate counts only.
          </li>
          <li>
            <strong>Server logs</strong> kept briefly by our host Vercel (such as IP address and time) for security and
            debugging.
          </li>
        </ul>
        <h2>ChatGPT and Claude</h2>
        <p>
          When you use {SITE.name} inside ChatGPT or Claude, our server only receives what it needs to show and check an
          exercise: verb ids, your answers and the chosen auxiliary. Nothing is stored or linked to a person. The
          conversation itself is governed by OpenAI&apos;s or Anthropic&apos;s privacy policy.
        </p>
        <h2>Contact</h2>
        <p>
          Questions or data requests: <Contact />
        </p>
      </section>
    </article>
  )
}
