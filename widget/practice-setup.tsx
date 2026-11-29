import { useEffect, useMemo, useState } from "react"
import { ArrowDownAZ, Play, Search, Shuffle, X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { searchKey } from "@/core/search"
import { pluralize } from "@/lib/format"
import type { VerbListItem } from "@/mcp/contract"
import type { StartPracticeArgs, TrainerBackend } from "./backend"

type Source = "B1" | "all" | "custom"
type Order = "random" | "alphabetical"

const COUNTS = [5, 10, 20, 50] as const
/** Server limit for one practice set (see start_practice). */
export const MAX_CUSTOM = 50

/** Choose what to practise inside the widget, without going back to the chat. */
export function PracticeSetup({
  backend,
  onStart,
  onCancel,
}: {
  backend: TrainerBackend
  onStart: (args: StartPracticeArgs) => Promise<void>
  onCancel?: () => void
}) {
  const [source, setSource] = useState<Source>("B1")
  const [count, setCount] = useState<number>(10)
  const [order, setOrder] = useState<Order>("random")
  const [picked, setPicked] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const args: StartPracticeArgs = source === "custom" ? { verbIds: picked, order } : { level: source, count, order }
  const ready = source !== "custom" || picked.length > 0

  const start = async () => {
    setBusy(true)
    setError(null)
    try {
      await onStart(args)
    } catch {
      setError("Starten lukte niet. Probeer het opnieuw.")
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5 p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-semibold">Wat wil je oefenen?</p>
          <p className="text-sm text-muted-foreground">Kies een set werkwoorden en de volgorde.</p>
        </div>
        {onCancel && (
          <Button variant="ghost" size="sm" onClick={onCancel}>
            <X /> Terug
          </Button>
        )}
      </div>

      <Row label="Werkwoorden">
        <ToggleGroup type="single" variant="outline" size="sm" value={source} onValueChange={v => v && setSource(v as Source)}>
          <ToggleGroupItem value="B1" className="px-3">B1</ToggleGroupItem>
          <ToggleGroupItem value="all" className="px-3">Alle</ToggleGroupItem>
          <ToggleGroupItem value="custom" className="px-3">Zelf kiezen</ToggleGroupItem>
        </ToggleGroup>
      </Row>

      {source === "custom" ? (
        <VerbPicker backend={backend} picked={picked} onChange={setPicked} />
      ) : (
        <Row label="Aantal">
          <ToggleGroup
            type="single"
            variant="outline"
            size="sm"
            value={String(count)}
            onValueChange={v => v && setCount(Number(v))}
          >
            {COUNTS.map(n => (
              <ToggleGroupItem key={n} value={String(n)} className="px-3 tabular-nums">
                {n}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </Row>
      )}

      <Row label="Volgorde">
        <ToggleGroup type="single" variant="outline" size="sm" value={order} onValueChange={v => v && setOrder(v as Order)}>
          <ToggleGroupItem value="random" className="gap-1.5 px-3">
            <Shuffle /> Willekeurig
          </ToggleGroupItem>
          <ToggleGroupItem value="alphabetical" className="gap-1.5 px-3">
            <ArrowDownAZ /> Alfabetisch
          </ToggleGroupItem>
        </ToggleGroup>
      </Row>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex justify-end">
        <Button disabled={!ready || busy} onClick={() => void start()}>
          <Play />
          {source === "custom"
            ? `Start met ${pluralize(picked.length, "werkwoord", "werkwoorden")}`
            : `Start met ${count} werkwoorden`}
        </Button>
      </div>
    </div>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <span className="w-24 text-sm font-medium">{label}</span>
      {children}
    </div>
  )
}

function VerbPicker({
  backend,
  picked,
  onChange,
}: {
  backend: TrainerBackend
  picked: string[]
  onChange: (ids: string[]) => void
}) {
  const [all, setAll] = useState<VerbListItem[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [query, setQuery] = useState("")

  useEffect(() => {
    let alive = true
    backend.listVerbs().then(
      list => alive && setAll(list),
      () => alive && setFailed(true)
    )
    return () => {
      alive = false
    }
  }, [backend])

  const byId = useMemo(() => new Map((all ?? []).map(v => [v.id, v])), [all])
  const matches = useMemo(() => {
    const q = searchKey(query.trim())
    if (!all) return []
    return all.filter(v => !picked.includes(v.id) && (!q || searchKey(`${v.infinitive} ${v.hint ?? ""}`).includes(q)))
  }, [all, picked, query])

  const full = picked.length >= MAX_CUSTOM
  const add = (id: string) => !full && onChange([...picked, id])
  const remove = (id: string) => onChange(picked.filter(p => p !== id))

  if (failed) return <p className="text-sm text-destructive">De lijst kon niet geladen worden.</p>
  if (!all) return <p className="text-sm text-muted-foreground">Lijst laden…</p>

  return (
    <div className="space-y-3 rounded-lg border bg-muted/30 p-3">
      {picked.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {picked.map(id => (
            <Badge key={id} variant="secondary" className="gap-1 pr-1">
              {byId.get(id)?.infinitive ?? id}
              <button
                type="button"
                onClick={() => remove(id)}
                aria-label={`${byId.get(id)?.infinitive ?? id} verwijderen`}
                className="rounded-sm p-0.5 hover:bg-muted-foreground/20"
              >
                <X className="size-3" />
              </button>
            </Badge>
          ))}
          <Button variant="ghost" size="sm" className="h-6 px-2 text-xs" onClick={() => onChange([])}>
            Wis alles
          </Button>
        </div>
      )}
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Zoek een werkwoord…"
          aria-label="Zoek een werkwoord"
          className="pl-8"
          autoComplete="off"
          spellCheck={false}
        />
      </div>
      {full ? (
        <p className="text-xs text-muted-foreground">Maximaal {MAX_CUSTOM} werkwoorden per keer.</p>
      ) : (
        <div className="flex max-h-48 flex-wrap gap-1.5 overflow-y-auto">
          {matches.slice(0, 60).map(v => (
            <Button key={v.id} variant="outline" size="sm" className="h-7 px-2.5" onClick={() => add(v.id)}>
              {v.infinitive}
              {v.hint && <span className="text-muted-foreground">({v.hint})</span>}
            </Button>
          ))}
          {matches.length === 0 && <p className="text-sm text-muted-foreground">Niets gevonden.</p>}
          {matches.length > 60 && (
            <p className="w-full text-xs text-muted-foreground">Nog {matches.length - 60} — typ om te zoeken.</p>
          )}
        </div>
      )}
    </div>
  )
}
