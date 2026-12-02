import { RotateCcw, Trophy } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { MarkedIn } from "@/components/vowel-change"
import { accuracy, type Session } from "@/core/session"
import type { Verb } from "@/core/verb"
import { markedForms } from "@/core/verb-page"
import { formatPast } from "@/lib/format"

type Props = {
  session: Session
  onRetry: (verbs: Verb[]) => void
  onNewSelection: () => void
}

export function SessionSummary({ session, onRetry, onNewSelection }: Props) {
  const { answered, perfect, mistakes } = session

  return (
    <Card>
      <CardHeader className="items-center text-center">
        <div className="mx-auto mb-2 grid size-14 place-items-center rounded-full bg-accent text-accent-foreground">
          <Trophy className="size-7" />
        </div>
        <CardTitle className="text-2xl">Klaar!</CardTitle>
        <CardDescription className="text-base">
          {answered === 0
            ? "Je hebt alle werkwoorden overgeslagen."
            : `${perfect} van ${answered} werkwoorden helemaal goed (${accuracy(session)}%).`}
        </CardDescription>
      </CardHeader>

      {mistakes.length > 0 && (
        <CardContent>
          <p className="mb-2 text-sm font-medium">Om te herhalen</p>
          <ul className="divide-y rounded-lg border text-sm">
            {mistakes.map(v => {
              // The changing vowel highlighted in every form, like after the mistake itself.
              const marked = markedForms(v)
              const show = (text: string, index: 0 | 1 | 2) =>
                marked ? <MarkedIn text={text} word={marked[index]} /> : text
              return (
                <li key={v.id} className="grid grid-cols-3 gap-2 px-3 py-2" lang="nl">
                  <span className="font-semibold">
                    {show(v.infinitive, 0)}
                    {v.hint && <span className="block text-xs font-normal text-muted-foreground">{v.hint}</span>}
                  </span>
                  <span>{show(formatPast(v), 1)}</span>
                  <span>{v.perfectTense ? show(v.perfectTense, 2) : "—"}</span>
                </li>
              )
            })}
          </ul>
        </CardContent>
      )}

      <CardFooter className="flex-col gap-2 sm:flex-row sm:justify-center">
        {mistakes.length > 0 && (
          <Button size="lg" onClick={() => onRetry(mistakes)} className="w-full sm:w-auto">
            <RotateCcw /> Oefen deze fouten ({mistakes.length})
          </Button>
        )}
        <Button
          size="lg"
          variant={mistakes.length ? "outline" : "default"}
          onClick={onNewSelection}
          className="w-full sm:w-auto"
        >
          Nieuwe selectie
        </Button>
      </CardFooter>
    </Card>
  )
}
