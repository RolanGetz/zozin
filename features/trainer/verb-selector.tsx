"use client"

import { useMemo, useState } from "react"
import { Play, Search, Shuffle, ArrowDownAZ } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"
import { matchesQuery } from "@/core/search"
import type { OrderMode } from "@/core/session"
import { isB1, type Verb } from "@/core/verb"
import { getVerbs, verbs } from "@/data/verb-repository"
import { pluralize } from "@/lib/format"
import type { Source } from "./use-trainer"


type Props = {
  source: Source
  onSourceChange: (source: Source) => void
  order: OrderMode
  onOrderChange: (order: OrderMode) => void
  customIds: ReadonlySet<string>
  onCustomIdsChange: (ids: Set<string>) => void
  mistakeIds: readonly string[]
  onStart: (verbs: Verb[]) => void
}

const b1Verbs = verbs.filter(isB1)

export function VerbSelector({
  source,
  onSourceChange,
  order,
  onOrderChange,
  customIds,
  onCustomIdsChange,
  mistakeIds,
  onStart,
}: Props) {
  const [query, setQuery] = useState("")

  const mistakes = useMemo(() => getVerbs(mistakeIds), [mistakeIds])

  const selected: readonly Verb[] =
    source === "all"
      ? verbs
      : source === "b1"
        ? b1Verbs
        : source === "mistakes"
          ? mistakes
          : verbs.filter(v => customIds.has(v.id))

  const options: { value: Source; label: string; count: number; hint?: string; disabled?: boolean }[] = [
    { value: "all", label: "Alle werkwoorden", count: verbs.length },
    { value: "b1", label: "B1-werkwoorden", count: b1Verbs.length, hint: "De belangrijkste voor het inburgeringsexamen" },
    {
      value: "mistakes",
      label: "Mijn fouten",
      count: mistakes.length,
      hint: mistakes.length ? "Werkwoorden die je eerder fout had" : "Nog geen fouten bewaard",
      disabled: mistakes.length === 0,
    },
    { value: "custom", label: "Eigen selectie", count: customIds.size, hint: "Wordt automatisch onthouden" },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Wat wil je oefenen?</CardTitle>
        <CardDescription>Kies een set werkwoorden en de volgorde.</CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <RadioGroup
          value={source}
          onValueChange={v => onSourceChange(v as Source)}
          className="grid gap-2 sm:grid-cols-2"
          aria-label="Werkwoorden"
        >
          {options.map(o => (
            <Label
              key={o.value}
              htmlFor={`source-${o.value}`}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-lg border p-3 font-normal transition-colors hover:bg-muted/50",
                "has-[button[data-state=checked]]:border-primary has-[button[data-state=checked]]:bg-accent/50",
                o.disabled && "cursor-not-allowed opacity-50 hover:bg-transparent"
              )}
            >
              <RadioGroupItem id={`source-${o.value}`} value={o.value} disabled={o.disabled} className="mt-0.5" />
              <span className="grid gap-0.5">
                <span className="font-medium">
                  {o.label} <span className="text-muted-foreground tabular-nums">({o.count})</span>
                </span>
                {o.hint && <span className="text-xs text-muted-foreground">{o.hint}</span>}
              </span>
            </Label>
          ))}
        </RadioGroup>

        {source === "custom" && (
          <CustomPicker query={query} onQueryChange={setQuery} selected={customIds} onChange={onCustomIdsChange} />
        )}

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-medium">Volgorde</span>
          <ToggleGroup
            type="single"
            variant="outline"
            size="sm"
            value={order}
            onValueChange={v => v && onOrderChange(v as OrderMode)}
          >
            <ToggleGroupItem value="random" className="gap-1.5 px-3">
              <Shuffle /> Willekeurig
            </ToggleGroupItem>
            <ToggleGroupItem value="alphabetical" className="gap-1.5 px-3">
              <ArrowDownAZ /> Alfabetisch
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </CardContent>

      <CardFooter className="justify-end">
        <Button size="lg" disabled={selected.length === 0} onClick={() => onStart([...selected])} className="w-full sm:w-auto">
          <Play /> Start met {pluralize(selected.length, "werkwoord", "werkwoorden")}
        </Button>
      </CardFooter>
    </Card>
  )
}

function CustomPicker({
  query,
  onQueryChange,
  selected,
  onChange,
}: {
  query: string
  onQueryChange: (q: string) => void
  selected: ReadonlySet<string>
  onChange: (ids: Set<string>) => void
}) {
  const visible = useMemo(() => {
    return verbs.filter(v => matchesQuery(v, query))
  }, [query])

  const groups = useMemo(() => {
    const map = new Map<string, Verb[]>()
    for (const v of visible) {
      const letter = v.infinitive.charAt(0).toUpperCase()
      map.set(letter, [...(map.get(letter) ?? []), v])
    }
    return [...map.entries()]
  }, [visible])

  const toggle = (id: string, on: boolean) => {
    const next = new Set(selected)
    if (on) next.add(id)
    else next.delete(id)
    onChange(next)
  }

  const setMany = (list: readonly Verb[], on: boolean) => {
    const next = new Set(selected)
    for (const v of list) {
      if (on) next.add(v.id)
      else next.delete(v.id)
    }
    onChange(next)
  }

  const allVisibleSelected = visible.length > 0 && visible.every(v => selected.has(v.id))

  return (
    <div className="space-y-3 rounded-lg border bg-muted/30 p-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-48 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={e => onQueryChange(e.target.value)}
            placeholder="Zoek…"
            aria-label="Zoek in werkwoorden"
            className="pl-8"
            autoComplete="off"
            spellCheck={false}
          />
        </div>
        <Button variant="outline" size="sm" onClick={() => setMany(visible, !allVisibleSelected)}>
          {allVisibleSelected ? "Niets" : "Alles"} {query ? "gevonden" : ""}
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setMany(verbs.filter(isB1), true)}>
          + B1
        </Button>
        {selected.size > 0 && (
          <Button variant="ghost" size="sm" onClick={() => onChange(new Set())}>
            Wissen
          </Button>
        )}
      </div>

      <div className="max-h-80 space-y-4 overflow-y-auto overscroll-contain pr-1">
        {groups.map(([letter, list]) => (
          <fieldset key={letter}>
            <legend className="mb-1.5 text-xs font-semibold text-muted-foreground">{letter}</legend>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1 sm:grid-cols-3">
              {list.map(v => (
                <Label
                  key={v.id}
                  className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 font-normal hover:bg-muted"
                >
                  <Checkbox checked={selected.has(v.id)} onCheckedChange={c => toggle(v.id, c === true)} />
                  <span className="truncate" title={v.hint}>
                    {v.infinitive}
                    {v.hint && <span className="text-muted-foreground"> ({v.hint})</span>}
                  </span>
                  {isB1(v) && (
                    <Badge variant="outline" className="ml-auto border-primary/40 px-1 py-0 text-[0.6rem] text-primary-text">
                      B1
                    </Badge>
                  )}
                </Label>
              ))}
            </div>
          </fieldset>
        ))}
        {groups.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">Niets gevonden.</p>}
      </div>
    </div>
  )
}
