import { checkAnswers, type Answers, type CheckResult } from "./answer"
import type { AuxiliaryChoice, Verb } from "./verb"

export type OrderMode = "random" | "alphabetical"

export type Session = {
  queue: Verb[]
  position: number
  /** Result for the current verb, null until it is checked. */
  result: CheckResult | null
  answered: number
  perfect: number
  /** Verbs answered with at least one mistake in this session, in order. */
  mistakes: Verb[]
  finished: boolean
}

export type SessionAction =
  | { type: "check"; answers: Answers; auxiliary: AuxiliaryChoice }
  | { type: "next" }
  | { type: "skip" }
  | { type: "finish" }

/** Random source is injectable so ordering is deterministic in tests. */
export function orderVerbs(verbs: readonly Verb[], mode: OrderMode, random: () => number = Math.random): Verb[] {
  const list = [...verbs]
  if (mode === "alphabetical") {
    return list.sort((a, b) => a.infinitive.localeCompare(b.infinitive, "nl"))
  }
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    const tmp = list[i]!
    list[i] = list[j]!
    list[j] = tmp
  }
  return list
}

export function createSession(queue: Verb[]): Session {
  return { queue, position: 0, result: null, answered: 0, perfect: 0, mistakes: [], finished: queue.length === 0 }
}

export function currentVerb(session: Session): Verb | undefined {
  return session.finished ? undefined : session.queue[session.position]
}

export function sessionReducer(session: Session, action: SessionAction): Session {
  const verb = currentVerb(session)

  switch (action.type) {
    case "check": {
      if (!verb || session.result) return session
      const result = checkAnswers(verb, action.answers, action.auxiliary)
      const isNewMistake = !result.perfect && !session.mistakes.some(v => v.id === verb.id)
      return {
        ...session,
        result,
        answered: session.answered + 1,
        perfect: session.perfect + (result.perfect ? 1 : 0),
        mistakes: isNewMistake ? [...session.mistakes, verb] : session.mistakes,
      }
    }
    case "next":
    case "skip": {
      if (!verb) return session
      const position = session.position + 1
      return position >= session.queue.length
        ? { ...session, result: null, finished: true }
        : { ...session, position, result: null }
    }
    case "finish":
      return { ...session, result: null, finished: true }
  }
}

export function accuracy(session: Pick<Session, "answered" | "perfect">): number {
  return session.answered === 0 ? 0 : Math.round((session.perfect / session.answered) * 100)
}

/** Persistent mistake list: add on any error, remove once answered perfectly. */
export function updateMistakeIds(ids: readonly string[], verbId: string, perfect: boolean): string[] {
  const rest = ids.filter(id => id !== verbId)
  return perfect ? rest : [...rest, verbId]
}

/** Max ids accepted from a shared link; more than the whole verb list is never legitimate. */
const MAX_SHARED_IDS = 300

/** "gaan,zijn, gaan" -> ["gaan", "zijn"]: comma-separated ids from a URL, trimmed and deduplicated. */
export function parseIdList(raw: string | null): string[] {
  if (!raw) return []
  const ids = raw
    .split(",")
    .map(id => id.trim())
    .filter(id => /^[a-z0-9-]{1,60}$/.test(id))
  return [...new Set(ids)].slice(0, MAX_SHARED_IDS)
}

/** Adds known verbs to the mistakes list (e.g. from the chat trainer); returns the list and how many were new. */
export function mergeMistakeIds(
  ids: readonly string[],
  incoming: readonly string[],
  isKnown: (id: string) => boolean
): { ids: string[]; added: number } {
  const fresh = incoming.filter(id => isKnown(id) && !ids.includes(id))
  return { ids: [...ids, ...fresh], added: fresh.length }
}
