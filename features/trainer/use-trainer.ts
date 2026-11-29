"use client"

import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import { checkAnswers, type Answers } from "@/core/answer"
import {
  createSession,
  mergeMistakeIds,
  orderVerbs,
  parseIdList,
  sessionReducer,
  updateMistakeIds,
  type OrderMode,
  type Session,
  type SessionAction,
} from "@/core/session"
import type { AuxiliaryChoice, Verb } from "@/core/verb"
import { getVerb } from "@/data/verb-repository"
import { getBrowserProgressStore } from "@/infrastructure/progress-store"

/** Set by the chat trainer's "save mistakes" link: /oefenen?fouten=gaan,zijn */
const MISTAKES_PARAM = "fouten"

let imported: { added: number; total: number } | null | undefined

/**
 * Runs once per page load: merges verbs from ?fouten= into the saved mistakes and
 * removes the parameter from the address bar, so a reload does not import again.
 */
function importMistakesFromUrl(): { added: number; total: number } | null {
  if (imported !== undefined) return imported
  imported = null
  const url = new URL(window.location.href)
  if (!url.searchParams.has(MISTAKES_PARAM)) return imported
  const store = getBrowserProgressStore()
  const incoming = parseIdList(url.searchParams.get(MISTAKES_PARAM))
  const { ids, added } = mergeMistakeIds(store.getMistakes(), incoming, id => getVerb(id) !== undefined)
  store.saveMistakes(ids)
  url.searchParams.delete(MISTAKES_PARAM)
  window.history.replaceState(null, "", url)
  imported = { added, total: ids.length }
  return imported
}

/** Which verbs to practise. */
export type Source = "all" | "b1" | "mistakes" | "custom"

/**
 * Must run in the browser only: render it after hydration (see Trainer).
 *
 * Glue between the pure session logic (core/session) and persistence
 * (infrastructure/progress-store). Components only call the returned actions.
 */
export function useTrainer() {
  const [source, setSource] = useState<Source>(() => (importMistakesFromUrl()?.total ? "mistakes" : "all"))
  const [order, setOrder] = useState<OrderMode>(() => getBrowserProgressStore().getOrder())
  const [customIds, setCustomIds] = useState<ReadonlySet<string>>(() => new Set(getBrowserProgressStore().getSelection()))
  const [mistakeIds, setMistakeIds] = useState<readonly string[]>(() => getBrowserProgressStore().getMistakes())
  const [session, setSession] = useState<Session | null>(null)

  useEffect(() => {
    const result = importMistakesFromUrl()
    if (!result) return
    toast.success(
      result.added
        ? `${result.added} ${result.added === 1 ? "werkwoord" : "werkwoorden"} toegevoegd aan "Mijn fouten"`
        : 'Deze werkwoorden staan al in "Mijn fouten"',
      { id: "imported-mistakes" }
    )
  }, [])

  const changeOrder = useCallback((mode: OrderMode) => {
    setOrder(mode)
    getBrowserProgressStore().saveOrder(mode)
  }, [])

  const changeCustomIds = useCallback((ids: Set<string>) => {
    setCustomIds(ids)
    getBrowserProgressStore().saveSelection([...ids])
  }, [])

  const start = useCallback(
    (verbs: Verb[]) => {
      setSession(createSession(orderVerbs(verbs, order)))
      window.scrollTo({ top: 0 })
    },
    [order]
  )

  const dispatch = useCallback((action: SessionAction) => {
    setSession(current => (current ? sessionReducer(current, action) : current))
  }, [])

  const check = useCallback(
    (verb: Verb, answers: Answers, auxiliary: AuxiliaryChoice) => {
      dispatch({ type: "check", answers, auxiliary })
      const { perfect } = checkAnswers(verb, answers, auxiliary)
      setMistakeIds(prev => {
        const next = updateMistakeIds(prev, verb.id, perfect)
        getBrowserProgressStore().saveMistakes(next)
        return next
      })
    },
    [dispatch]
  )

  return {
    selection: { source, setSource, order, changeOrder, customIds, changeCustomIds, mistakeIds },
    session,
    start,
    check,
    next: () => dispatch({ type: "next" }),
    skip: () => dispatch({ type: "skip" }),
    finish: () => dispatch({ type: "finish" }),
    reset: () => setSession(null),
  }
}
