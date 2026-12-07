"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { EyeOff, Printer, Search, X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"
import { verbSearchText, searchKey } from "@/core/search"
import { expectedAuxiliary, isB1, type Verb } from "@/core/verb"
import { verbSlug } from "@/core/verb-page"
import { verbs } from "@/data/verb-repository"
import { AUXILIARY_LABELS, formatForm, formatPast, pluralize } from "@/lib/format"

type LevelFilter = "all" | "B1"
type HiddenColumn = "none" | "past" | "perfect"

const searchIndex = new Map(verbs.map(v => [v.id, verbSearchText(v)]))

export function VerbList() {
  const [query, setQuery] = useState("")
  const [level, setLevel] = useState<LevelFilter>("all")
  const [hidden, setHidden] = useState<HiddenColumn>("none")
  const [revealed, setRevealed] = useState<Set<string>>(new Set())

  const filtered = useMemo(() => {
    const q = searchKey(query.trim())
    return verbs.filter(v => (level === "all" || isB1(v)) && (!q || (searchIndex.get(v.id) ?? "").includes(q)))
  }, [query, level])

  const changeHidden = (value: string) => {
    setHidden((value || "none") as HiddenColumn)
    setRevealed(new Set())
  }

  const toggleReveal = (key: string) =>
    setRevealed(prev => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })

  const cell = (verb: Verb, column: Exclude<HiddenColumn, "none">, content: React.ReactNode) => {
    if (hidden !== column) return content
    const key = `${verb.id}:${column}`
    const concealed = !revealed.has(key)
    return (
      <button
        type="button"
        onClick={() => toggleReveal(key)}
        aria-label={concealed ? `Toon vorm van ${verb.infinitive}` : `Verberg vorm van ${verb.infinitive}`}
        className={cn(
          "-mx-2 block min-h-9 w-[calc(100%+1rem)] rounded-md px-2 py-1 text-left transition-colors focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-none",
          concealed ? "bg-muted hover:bg-accent print:bg-transparent" : "hover:bg-muted"
        )}
      >
        <span className={cn(concealed && "invisible")}>{content}</span>
      </button>
    )
  }

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Sterke werkwoorden</h1>
        <p className="max-w-2xl text-muted-foreground">
          Infinitief, verleden tijd en voltooid deelwoord in één overzicht. Verberg een kolom om jezelf
          te overhoren en tik op een cel om het antwoord te zien. Liever per rijtje leren?{" "}
          <Link href="/klinkerwisseling" className="font-medium text-primary-text hover:underline">
            Werkwoorden per klinkerwisseling
          </Link>
          .
        </p>
      </header>

      <div className="space-y-3 print:hidden">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Zoek een werkwoord of vorm…"
            aria-label="Zoek een werkwoord"
            className="h-11 pr-10 pl-9 text-base [&::-webkit-search-cancel-button]:hidden"
            autoComplete="off"
            spellCheck={false}
          />
          {query && (
            <Button
              variant="ghost"
              size="icon-sm"
              className="absolute top-1/2 right-1.5 -translate-y-1/2"
              onClick={() => setQuery("")}
              aria-label="Zoekopdracht wissen"
            >
              <X />
            </Button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ToggleGroup
            type="single"
            variant="outline"
            value={level}
            onValueChange={v => v && setLevel(v as LevelFilter)}
            aria-label="Niveau"
          >
            <ToggleGroupItem value="all" className="px-3">Alle</ToggleGroupItem>
            <ToggleGroupItem value="B1" className="px-3">B1</ToggleGroupItem>
          </ToggleGroup>

          <ToggleGroup
            type="single"
            variant="outline"
            value={hidden === "none" ? "" : hidden}
            onValueChange={changeHidden}
            aria-label="Kolom verbergen"
          >
            <ToggleGroupItem value="past" className="gap-1.5 px-3">
              <EyeOff /> Verleden tijd
            </ToggleGroupItem>
            <ToggleGroupItem value="perfect" className="gap-1.5 px-3">
              <EyeOff /> Deelwoord
            </ToggleGroupItem>
          </ToggleGroup>

          <Button variant="ghost" size="sm" onClick={() => window.print()} className="ml-auto hidden sm:inline-flex">
            <Printer /> Afdrukken
          </Button>
        </div>

        <p className="text-sm text-muted-foreground" aria-live="polite">
          {pluralize(filtered.length, "werkwoord", "werkwoorden")}
        </p>
      </div>

      <div className="overflow-clip rounded-xl border bg-card print:rounded-none print:border-0">
        <table className="w-full table-fixed border-collapse text-sm sm:text-base">
          <thead className="sticky top-14 z-10 bg-muted/95 backdrop-blur print:static">
            <tr className="text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              <th scope="col" className="px-3 py-3 sm:px-4">Infinitief</th>
              <th scope="col" className="px-3 py-3 sm:px-4">
                Verleden tijd <span className="hidden font-normal normal-case sm:inline">(ev – mv)</span>
              </th>
              <th scope="col" className="px-3 py-3 sm:px-4">Voltooid deelwoord</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filtered.map(verb => {
              const aux = expectedAuxiliary(verb)
              return (
                <tr key={verb.id} className="align-middle transition-colors hover:bg-muted/40 print:break-inside-avoid">
                  <td className="px-3 py-2.5 font-semibold break-words sm:px-4">
                    {/* No prefetch: the list has 280 links and most visitors open one or none. */}
                    <Link
                      href={`/werkwoord/${verbSlug(verb.infinitive)}`}
                      prefetch={false}
                      className="underline-offset-4 hover:text-primary-text hover:underline"
                    >
                      {verb.infinitive}
                    </Link>
                    {verb.hint && (
                      <span className="block text-xs font-normal text-muted-foreground italic">{verb.hint}</span>
                    )}
                    {isB1(verb) && (
                      <Badge variant="outline" className="ml-1.5 border-primary/40 px-1.5 py-0 text-[0.65rem] text-primary-text">
                        B1
                      </Badge>
                    )}
                  </td>
                  <td className="px-3 py-2.5 break-words sm:px-4">{cell(verb, "past", formatPast(verb) || "—")}</td>
                  <td className="px-3 py-2.5 break-words sm:px-4">
                    {cell(
                      verb,
                      "perfect",
                      verb.pastParticiple ? (
                        <>
                          <span className="block text-xs leading-tight text-muted-foreground">
                            {AUXILIARY_LABELS[aux]}
                          </span>
                          {formatForm(verb.pastParticiple)}
                        </>
                      ) : (
                        "—"
                      )
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="px-4 py-10 text-center text-muted-foreground">
            Geen werkwoorden gevonden voor “{query}”.
          </p>
        )}
      </div>

      <div className="flex justify-center print:hidden">
        <Button asChild size="lg">
          <Link href="/oefenen">Oefen deze werkwoorden</Link>
        </Button>
      </div>
    </div>
  )
}
