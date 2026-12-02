"use client"

import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Toaster } from "@/components/ui/sonner"
import { currentVerb } from "@/core/session"
import { useHydrated } from "@/lib/use-hydrated"
import { SessionSummary } from "./session-summary"
import { useTrainer } from "./use-trainer"
import { VerbCard } from "./verb-card"
import { VerbSelector } from "./verb-selector"

export function Trainer() {
  // Saved selection lives in localStorage, so wait for the client before rendering.
  const screen = useHydrated() ? <TrainerScreen /> : <div className="mx-auto h-96 max-w-2xl animate-pulse rounded-xl bg-muted/40" />
  return (
    <>
      {screen}
      {/* Only the trainer shows toasts, so other pages don't load sonner. */}
      <Toaster position="top-center" />
    </>
  )
}

function TrainerScreen() {
  const { selection, session, start, check, next, skip, finish, reset } = useTrainer()

  if (!session) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <header className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">Oefenen</h1>
          <p className="text-muted-foreground">
            Vul de verleden tijd en het voltooid deelwoord in en kies het juiste hulpwerkwoord.
          </p>
        </header>
        <VerbSelector
          source={selection.source}
          onSourceChange={selection.setSource}
          order={selection.order}
          onOrderChange={selection.changeOrder}
          customIds={selection.customIds}
          onCustomIdsChange={selection.changeCustomIds}
          mistakeIds={selection.mistakeIds}
          onStart={start}
        />
      </div>
    )
  }

  if (session.finished) {
    return (
      <div className="mx-auto max-w-2xl">
        <SessionSummary session={session} onRetry={start} onNewSelection={reset} />
      </div>
    )
  }

  const verb = currentVerb(session)
  const { position, queue, perfect, answered } = session

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="text-sm">
          <span className="font-semibold tabular-nums">
            {position + 1} / {queue.length}
          </span>
          <span className="text-muted-foreground"> · </span>
          <span className="text-muted-foreground tabular-nums">
            {perfect} van {answered} goed
          </span>
        </div>
        <Button variant="ghost" size="sm" onClick={answered ? finish : reset}>
          <X /> Stoppen
        </Button>
      </div>
      <Progress value={(position / queue.length) * 100} aria-label="Voortgang" />

      {verb && (
        <VerbCard
          key={`${position}:${verb.id}`}
          verb={verb}
          result={session.result}
          onCheck={(answers, auxiliary) => check(verb, answers, auxiliary)}
          onNext={next}
          onSkip={skip}
        />
      )}
    </div>
  )
}
