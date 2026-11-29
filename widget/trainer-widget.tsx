import { useEffect, useRef, useState } from "react"
import { ExternalLink, ListChecks, RotateCcw, Trophy, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import type { Answers, CheckResult } from "@/core/answer"
import type { AuxiliaryChoice, Verb } from "@/core/verb"
import { VerbCard } from "@/features/trainer/verb-card"
import { formatPast } from "@/lib/format"
import type { FullVerb, PracticeCard } from "@/mcp/contract"
import { maskedVerb, mistakesUrl, summarize, toCheckResult, toVerb } from "./adapters"
import type { StartPracticeArgs, TrainerBackend } from "./backend"
import { PracticeSetup } from "./practice-setup"

type Phase =
  | { name: "loading" }
  | { name: "practice"; cards: PracticeCard[]; position: number }
  | { name: "done"; cards: PracticeCard[] }
  | { name: "setup"; back: Phase | null }

export function TrainerWidget({ backend }: { backend: TrainerBackend }) {
  const [phase, setPhase] = useState<Phase>({ name: "loading" })
  const [verb, setVerb] = useState<Verb | null>(null)
  const [result, setResult] = useState<CheckResult | null>(null)
  const [stats, setStats] = useState({ answered: 0, perfect: 0 })
  const [mistakes, setMistakes] = useState<FullVerb[]>([])
  const [error, setError] = useState<string | null>(null)
  const busy = useRef(false)
  const [linkError, setLinkError] = useState(false)

  const start = (cards: PracticeCard[]) => {
    setPhase({ name: "practice", cards, position: 0 })
    setVerb(cards[0] ? maskedVerb(cards[0]) : null)
    setResult(null)
    setStats({ answered: 0, perfect: 0 })
    setMistakes([])
    setLinkError(false)
  }

  const startNew = async (args: StartPracticeArgs) => {
    const practice = await backend.startPractice(args)
    start(practice.cards)
  }

  const openSite = (ids: string[]) => {
    setLinkError(false)
    backend.openLink(mistakesUrl(ids)).catch(() => setLinkError(true))
  }

  useEffect(() => {
    backend.onPractice(p => start(p.cards))
    backend.onTheme(theme => document.documentElement.classList.toggle("dark", theme === "dark"))
  }, [backend])

  const finish = (cards: PracticeCard[], answered = stats.answered, perfect = stats.perfect, wrong = mistakes) => {
    setPhase({ name: "done", cards })
    if (answered > 0) void backend.report(summarize(answered, perfect, wrong)).catch(() => {})
  }

  if (phase.name === "loading") {
    return <p className="p-6 text-center text-sm text-muted-foreground">Werkwoorden laden…</p>
  }

  if (phase.name === "setup") {
    const back = phase.back
    return (
      <PracticeSetup
        backend={backend}
        onStart={startNew}
        onCancel={back ? () => setPhase(back) : undefined}
      />
    )
  }

  if (phase.name === "done") {
    const pct = stats.answered ? Math.round((stats.perfect / stats.answered) * 100) : 0
    const retry = phase.cards.filter(c => mistakes.some(m => m.id === c.id))
    return (
      <div className="space-y-4 p-4">
        <div className="flex items-center gap-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground">
            <Trophy className="size-5" />
          </div>
          <div>
            <p className="font-semibold">Klaar!</p>
            <p className="text-sm text-muted-foreground">
              {stats.answered
                ? `${stats.perfect} van ${stats.answered} helemaal goed (${pct}%)`
                : "Je hebt alle werkwoorden overgeslagen."}
            </p>
          </div>
        </div>
        {mistakes.length > 0 && (
          <ul className="divide-y rounded-lg border text-sm">
            {mistakes.map(v => (
              <li key={v.id} className="grid grid-cols-3 gap-2 px-3 py-2">
                <span className="font-semibold">{v.infinitive}</span>
                <span>{formatPast(toVerb(v))}</span>
                <span>{v.perfectTense || "—"}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap gap-2">
          {retry.length > 0 && (
            <Button onClick={() => start(retry)}>
              <RotateCcw /> Oefen fouten ({retry.length})
            </Button>
          )}
          <Button variant="outline" onClick={() => start(phase.cards)}>
            Nog een keer
          </Button>
          <Button variant="outline" onClick={() => setPhase({ name: "setup", back: phase })}>
            <ListChecks /> Andere werkwoorden
          </Button>
        </div>
        <div className="space-y-1 border-t pt-3 text-sm text-muted-foreground">
          <p>
            {mistakes.length > 0
              ? "Bewaar je fouten op de website en oefen ze later opnieuw. Er wordt niets op een server opgeslagen."
              : "Oefen verder op de website: je voortgang blijft in je eigen browser."}
          </p>
          <Button variant="link" className="h-auto p-0" onClick={() => openSite(mistakes.map(m => m.id))}>
            <ExternalLink /> {mistakes.length > 0 ? "Bewaar fouten op de website" : "Open de website"}
          </Button>
          {linkError && <p className="text-destructive">De link kon niet geopend worden: {mistakesUrl(mistakes.map(m => m.id))}</p>}
        </div>
      </div>
    )
  }

  const { cards, position } = phase
  const card = cards[position]

  const check = async (answers: Answers, auxiliary: AuxiliaryChoice) => {
    if (!card || busy.current) return
    busy.current = true
    setError(null)
    try {
      const output = await backend.checkAnswer({ verbId: card.id, ...answers, auxiliary })
      setVerb(toVerb(output.verb))
      setResult(toCheckResult(output))
      setStats(s => ({ answered: s.answered + 1, perfect: s.perfect + (output.perfect ? 1 : 0) }))
      if (!output.perfect) setMistakes(m => (m.some(v => v.id === output.verb.id) ? m : [...m, output.verb]))
    } catch {
      setError("Controleren lukte niet. Probeer het opnieuw.")
    } finally {
      busy.current = false
    }
  }

  const next = () => {
    const nextPosition = position + 1
    const nextCard = cards[nextPosition]
    if (!nextCard) return finish(cards)
    setPhase({ name: "practice", cards, position: nextPosition })
    setVerb(maskedVerb(nextCard))
    setResult(null)
  }

  return (
    <div className="space-y-3 p-3 sm:p-4">
      <div className="flex items-center justify-between gap-4 text-sm">
        <span>
          <span className="font-semibold tabular-nums">
            {position + 1} / {cards.length}
          </span>
          <span className="text-muted-foreground tabular-nums">
            {" "}
            · {stats.perfect} van {stats.answered} goed
          </span>
        </span>
        <span className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={() => setPhase({ name: "setup", back: phase })}>
            <ListChecks /> Kiezen
          </Button>
          <Button variant="ghost" size="sm" onClick={() => finish(cards)}>
            <X /> Stoppen
          </Button>
        </span>
      </div>
      <Progress value={(position / cards.length) * 100} aria-label="Voortgang" />
      {error && <p className="text-sm text-destructive">{error}</p>}
      {verb && card && (
        <VerbCard
          key={`${position}:${card.id}`}
          verb={verb}
          result={result}
          onCheck={(answers, auxiliary) => void check(answers, auxiliary)}
          onNext={next}
          onSkip={next}
        />
      )}
    </div>
  )
}
