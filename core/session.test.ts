import { describe, expect, it } from "vitest"
import type { Answers } from "./answer"
import {
  accuracy,
  createSession,
  currentVerb,
  mergeMistakeIds,
  orderVerbs,
  parseIdList,
  sessionReducer,
  updateMistakeIds,
  type Session,
  type SessionAction,
} from "./session"
import { makeVerb } from "./test-verbs"

const lopen = makeVerb()
const komen = makeVerb({
  id: "komen",
  infinitive: "komen",
  pastSingular: "kwam",
  pastPlural: "kwamen",
  pastParticiple: "gekomen",
  auxiliary: "zijn",
})
const aankomen = makeVerb({ id: "aankomen", infinitive: "aankomen" })

const right: Answers = { pastSingular: "liep", pastPlural: "liepen", pastParticiple: "gelopen" }
const wrong: Answers = { pastSingular: "loopte", pastPlural: "liepen", pastParticiple: "gelopen" }

const run = (session: Session, ...actions: SessionAction[]) => actions.reduce(sessionReducer, session)

describe("orderVerbs", () => {
  it("sorts alphabetically with Dutch collation", () => {
    expect(orderVerbs([lopen, komen, aankomen], "alphabetical").map(v => v.id)).toEqual(["aankomen", "komen", "lopen"])
  })

  it("shuffles with the injected random source and keeps every verb", () => {
    const shuffled = orderVerbs([lopen, komen, aankomen], "random", () => 0)
    expect(shuffled.map(v => v.id)).toEqual(["komen", "aankomen", "lopen"])
    expect(new Set(shuffled)).toEqual(new Set([lopen, komen, aankomen]))
  })

  it("does not mutate the input", () => {
    const input = [lopen, komen]
    orderVerbs(input, "random", () => 0)
    expect(input).toEqual([lopen, komen])
  })
})

describe("session", () => {
  it("starts at the first verb", () => {
    const session = createSession([lopen, komen])
    expect(currentVerb(session)).toBe(lopen)
    expect(session.finished).toBe(false)
  })

  it("an empty queue is finished immediately", () => {
    expect(createSession([]).finished).toBe(true)
  })

  it("counts a perfect answer", () => {
    const session = run(createSession([lopen]), { type: "check", answers: right, auxiliary: "hebben" })
    expect(session.result?.perfect).toBe(true)
    expect(session).toMatchObject({ answered: 1, perfect: 1, mistakes: [] })
  })

  it("records a mistake once per verb", () => {
    const session = run(createSession([lopen]), { type: "check", answers: wrong, auxiliary: "hebben" })
    expect(session).toMatchObject({ answered: 1, perfect: 0, mistakes: [lopen] })
  })

  it("ignores a second check of the same verb", () => {
    const once = run(createSession([lopen]), { type: "check", answers: wrong, auxiliary: "hebben" })
    expect(sessionReducer(once, { type: "check", answers: right, auxiliary: "hebben" })).toBe(once)
  })

  it("moves to the next verb and clears the result", () => {
    const session = run(createSession([lopen, komen]), { type: "check", answers: right, auxiliary: "hebben" }, { type: "next" })
    expect(currentVerb(session)).toBe(komen)
    expect(session.result).toBeNull()
  })

  it("skipping does not count as answered", () => {
    const session = run(createSession([lopen, komen]), { type: "skip" })
    expect(currentVerb(session)).toBe(komen)
    expect(session.answered).toBe(0)
  })

  it("finishes after the last verb", () => {
    const session = run(createSession([lopen]), { type: "check", answers: right, auxiliary: "hebben" }, { type: "next" })
    expect(session.finished).toBe(true)
    expect(currentVerb(session)).toBeUndefined()
  })

  it("can be stopped early and ignores actions afterwards", () => {
    const stopped = run(createSession([lopen, komen]), { type: "finish" })
    expect(stopped.finished).toBe(true)
    expect(run(stopped, { type: "next" }, { type: "check", answers: right, auxiliary: "hebben" })).toBe(stopped)
  })
})

describe("accuracy", () => {
  it("is a rounded percentage and 0 when nothing was answered", () => {
    expect(accuracy({ answered: 0, perfect: 0 })).toBe(0)
    expect(accuracy({ answered: 3, perfect: 2 })).toBe(67)
  })
})

describe("updateMistakeIds", () => {
  it("adds a verb after a mistake without duplicates", () => {
    expect(updateMistakeIds(["a"], "b", false)).toEqual(["a", "b"])
    expect(updateMistakeIds(["a", "b"], "a", false)).toEqual(["b", "a"])
  })

  it("removes a verb once it is answered perfectly", () => {
    expect(updateMistakeIds(["a", "b"], "a", true)).toEqual(["b"])
    expect(updateMistakeIds(["b"], "a", true)).toEqual(["b"])
  })
})

describe("parseIdList", () => {
  it("splits, trims, deduplicates and drops junk", () => {
    expect(parseIdList("gaan, zijn,gaan,,<script>,zweren-eed")).toEqual(["gaan", "zijn", "zweren-eed"])
    expect(parseIdList(null)).toEqual([])
  })
})

describe("mergeMistakeIds", () => {
  it("adds only known, new ids", () => {
    const known = new Set(["gaan", "zijn", "lopen"])
    expect(mergeMistakeIds(["gaan"], ["gaan", "zijn", "nope"], id => known.has(id))).toEqual({
      ids: ["gaan", "zijn"],
      added: 1,
    })
  })
})
