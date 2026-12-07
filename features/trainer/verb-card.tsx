"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowRight, Check, CornerDownLeft, Info, SkipForward, X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { VowelChange } from "@/components/vowel-change"
import {
  alternatives,
  initialAuxiliary,
  EMPTY_ANSWERS,
  normalizeAnswer,
  type Answers,
  type CheckResult,
} from "@/core/answer"
import { isB1, VERB_FORMS, type AuxiliaryChoice, type Verb, type VerbForm } from "@/core/verb"
import { formatForm } from "@/lib/format"
import { cn } from "@/lib/utils"
import { vowelHint } from "./vowel-hint"

const FIELDS: { form: VerbForm; label: string }[] = [
  { form: "pastSingular", label: "Verleden tijd enkelvoud" },
  { form: "pastPlural", label: "Verleden tijd meervoud" },
  { form: "pastParticiple", label: "Voltooid deelwoord" },
]

const AUX_OPTIONS: { value: AuxiliaryChoice; label: string }[] = [
  { value: "hebben", label: "hebben" },
  { value: "zijn", label: "zijn" },
  { value: "both", label: "beide" },
]

type Props = {
  verb: Verb
  result: CheckResult | null
  onCheck: (answers: Answers, auxiliary: AuxiliaryChoice) => void
  onNext: () => void
  onSkip: () => void
}

/** Keep `key={verb.id}` on this component so the inputs reset for every verb. */
export function VerbCard({ verb, result, onCheck, onNext, onSkip }: Props) {
  const [answers, setAnswers] = useState<Answers>(EMPTY_ANSWERS)
  const [auxiliary, setAuxiliary] = useState<AuxiliaryChoice | null>(() => initialAuxiliary(verb))
  /** Set when the user tries to check without choosing hebben/zijn/beide. */
  const [auxMissing, setAuxMissing] = useState(false)
  const inputs = useRef<(HTMLInputElement | null)[]>([])
  const nextButton = useRef<HTMLButtonElement>(null)
  const auxGroup = useRef<HTMLDivElement>(null)
  const checked = result !== null
  // Only after a wrong form: the vowel change is what most mistakes with strong verbs are about.
  const hint = result && VERB_FORMS.some(form => !result.forms[form].correct) ? vowelHint(verb) : null
  const auxOptions = verb.auxiliary === null ? [{ value: "none" as const, label: "zonder" }] : AUX_OPTIONS

  useEffect(() => {
    if (checked) nextButton.current?.focus()
    else inputs.current.find(Boolean)?.focus({ preventScroll: true })
  }, [checked])

  return (
    <Card className="gap-0 py-0">
      <form
        onSubmit={e => {
          e.preventDefault()
          if (checked) return onNext()
          if (auxiliary === null) {
            // Like any form with a required field: don't check, point at what is missing.
            setAuxMissing(true)
            auxGroup.current?.querySelector("button")?.focus()
            return
          }
          onCheck(answers, auxiliary)
        }}
      >
        <CardContent className="space-y-6 p-5 sm:p-8">
          <div className="space-y-1.5 text-center">
            <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">Infinitief</p>
            <h2 className="text-4xl font-bold tracking-tight break-words sm:text-5xl" lang="nl">
              {verb.infinitive}
            </h2>
            {verb.hint && (
              <p className="text-sm text-muted-foreground italic" lang="nl">
                {verb.hint}
              </p>
            )}
            {isB1(verb) && (
              <Badge variant="outline" className="border-primary/40 text-primary-text">
                B1
              </Badge>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {FIELDS.map(({ form, label }, i) => {
              const accepted = alternatives(verb[form])
              const exists = accepted.length > 0
              const formResult = result?.forms[form]
              const given = normalizeAnswer(answers[form])
              const others = accepted.filter(a => a !== given)
              return (
                <div key={form} className="space-y-1.5">
                  <Label htmlFor={form} className="text-xs text-muted-foreground">
                    {label}
                  </Label>
                  <div className="relative">
                    <Input
                      ref={el => {
                        inputs.current[i] = exists ? el : null
                      }}
                      id={form}
                      value={answers[form]}
                      onChange={e => setAnswers(a => ({ ...a, [form]: e.target.value }))}
                      onKeyDown={e => {
                        // Enter moves to the next field; only the last one submits.
                        // Enter moves to the next field (the "next" key on phone keyboards);
                        // in the last one it submits the form as usual.
                        const next = inputs.current.slice(i + 1).find(Boolean)
                        if (e.key === "Enter" && !checked && next) {
                          e.preventDefault()
                          next.focus()
                        }
                      }}
                      placeholder={exists ? undefined : "—"}
                      disabled={!exists}
                      readOnly={checked}
                      aria-invalid={formResult && !formResult.correct ? true : undefined}
                      aria-describedby={accepted.length > 1 ? `${form}-hint` : undefined}
                      autoComplete="off"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      enterKeyHint={i === FIELDS.length - 1 ? "done" : "next"}
                      lang="nl"
                      className={cn(
                        "h-12 pr-9 text-lg",
                        formResult?.correct && exists && "border-success bg-success/5 focus-visible:ring-success/30",
                        formResult && !formResult.correct && "bg-destructive/5"
                      )}
                    />
                    {formResult && exists && (
                      <span className="absolute top-1/2 right-3 -translate-y-1/2" aria-hidden>
                        {formResult.correct ? (
                          <Check className="size-4 text-success" />
                        ) : (
                          <X className="size-4 text-destructive" />
                        )}
                      </span>
                    )}
                  </div>
                  {!checked && accepted.length > 1 && (
                    <p id={`${form}-hint`} className="text-xs text-muted-foreground">
                      Meerdere vormen mogelijk, één is genoeg
                    </p>
                  )}
                  {formResult && !formResult.correct && (
                    <p className="text-sm">
                      <span className="text-muted-foreground">Juist: </span>
                      <span className="font-semibold text-success">{formatForm(verb[form])}</span>
                    </p>
                  )}
                  {formResult?.correct && exists && others.length > 0 && (
                    <p className="text-sm text-muted-foreground">Ook goed: {others.join(", ")}</p>
                  )}
                </div>
              )
            })}
          </div>

          <div className="space-y-2" ref={auxGroup}>
            <p id="aux-label" className="text-xs text-muted-foreground">
              Hulpwerkwoord in de voltooide tijd
            </p>
            <ToggleGroup
              type="single"
              variant="outline"
              value={auxiliary ?? ""}
              onValueChange={v => {
                if (!v || checked) return
                setAuxiliary(v as AuxiliaryChoice)
                setAuxMissing(false)
              }}
              aria-label="Hulpwerkwoord"
              aria-invalid={auxMissing || undefined}
              aria-describedby={auxMissing ? "aux-missing" : undefined}
              className="w-full sm:w-auto"
            >
              {auxOptions.map(o => (
                <ToggleGroupItem
                  key={o.value}
                  value={o.value}
                  className={cn(
                    "flex-1 px-4 sm:flex-none",
                    auxMissing && "border-destructive/60",
                    result &&
                      o.value === auxiliary &&
                      (result.auxiliary.correct
                        ? "border-success! bg-success/10! text-success!"
                        : "border-destructive! bg-destructive/10! text-destructive!")
                  )}
                >
                  {o.label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            {auxMissing && (
              <p id="aux-missing" role="alert" className="text-sm text-destructive">
                Kies hebben, zijn of beide.
              </p>
            )}
            {result?.auxiliary.partial && (
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Info className="size-4 shrink-0 text-info" />
                Goed! Ook {auxiliary === "hebben" ? "zijn" : "hebben"} is mogelijk.
              </p>
            )}
          </div>

          {result && (
            <div
              className={cn("rounded-lg border p-4", result.perfect ? "border-success/40 bg-success/5" : "bg-muted/50")}
              role="status"
            >
              <p className="text-xs text-muted-foreground">Perfectum</p>
              <p className="text-xl font-semibold" lang="nl">
                {verb.perfectTense || "— (zullen heeft geen voltooide tijd)"}
              </p>
              {hint && (
                <div className="mt-3 space-y-0.5 border-t pt-3">
                  <p className="text-xs text-muted-foreground">
                    {hint.changes ? "Klinkerwisseling" : "De klinker blijft hetzelfde"}
                  </p>
                  <p className="text-lg">
                    <VowelChange forms={hint.forms} />
                  </p>
                  {hint.similar.length > 0 && (
                    <p className="text-sm text-muted-foreground" lang="nl">
                      Net zo: {hint.similar.join(", ")}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </CardContent>

        <div className="flex flex-col-reverse gap-2 border-t bg-muted/30 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          {/* Keyboard tip, not a control: hidden on touch screens, where there is no Enter key to press. */}
          <p className="hidden items-center gap-1.5 text-xs text-muted-foreground select-none sm:flex pointer-coarse:hidden">
            Druk op
            <kbd className="inline-flex items-center gap-1 rounded border bg-background px-1.5 py-0.5 font-mono text-[11px]">
              Enter <CornerDownLeft className="size-3" />
            </kbd>
            {checked ? "voor het volgende werkwoord" : "om te controleren"}
          </p>
          <div className="flex gap-2">
            {checked ? (
              <Button ref={nextButton} type="submit" size="lg" className="flex-1 sm:flex-none">
                Volgende <ArrowRight />
              </Button>
            ) : (
              <>
                <Button type="button" variant="ghost" size="lg" onClick={onSkip} className="flex-1 sm:flex-none">
                  <SkipForward /> Overslaan
                </Button>
                <Button type="submit" size="lg" className="flex-1 sm:flex-none">
                  <Check /> Controleren
                </Button>
              </>
            )}
          </div>
        </div>
      </form>
    </Card>
  )
}
