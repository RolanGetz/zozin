import { describe, expect, it } from "vitest"
import legacyIndex from "@/data/legacy-index.json"
import { createProgressStore, KEYS, LEGACY_KEYS, legacyIndexesToIds, type KeyValueStorage } from "./progress-store"

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial))
  const storage: KeyValueStorage = {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: key => void data.delete(key),
  }
  return { storage, data }
}

const throwingStorage: KeyValueStorage = {
  getItem: () => {
    throw new Error("SecurityError")
  },
  setItem: () => {
    throw new Error("QuotaExceededError")
  },
  removeItem: () => {
    throw new Error("SecurityError")
  },
}

describe("progress store", () => {
  it("has sensible defaults on an empty storage", () => {
    const store = createProgressStore(memoryStorage().storage)
    expect(store.getSelection()).toEqual([])
    expect(store.getMistakes()).toEqual([])
    expect(store.getOrder()).toBe("random")
  })

  it("round-trips selection, mistakes and order", () => {
    const { storage } = memoryStorage()
    const store = createProgressStore(storage)
    store.saveSelection(["gaan", "zijn"])
    store.saveMistakes(["lopen"])
    store.saveOrder("alphabetical")

    const reopened = createProgressStore(storage)
    expect(reopened.getSelection()).toEqual(["gaan", "zijn"])
    expect(reopened.getMistakes()).toEqual(["lopen"])
    expect(reopened.getOrder()).toBe("alphabetical")
  })

  it("ignores corrupt or foreign data", () => {
    const { storage } = memoryStorage({ [KEYS.selection]: "{not json", [KEYS.mistakes]: '[1, "gaan", null]' })
    const store = createProgressStore(storage)
    expect(store.getSelection()).toEqual([])
    expect(store.getMistakes()).toEqual(["gaan"])
  })

  it("works without storage at all (private mode, SSR)", () => {
    for (const storage of [null, throwingStorage]) {
      const store = createProgressStore(storage)
      expect(() => store.saveSelection(["gaan"])).not.toThrow()
      expect(store.getSelection()).toEqual([])
      expect(store.getOrder()).toBe("random")
    }
  })
})

describe("migration from the index-based version", () => {
  it("converts indexes to ids, then removes the old keys", () => {
    const { storage, data } = memoryStorage({
      [LEGACY_KEYS.selection]: "[0, 2, 2, 9999]",
      [LEGACY_KEYS.order]: "inOrder",
      [LEGACY_KEYS.practiceMode]: "all",
    })
    const store = createProgressStore(storage)

    expect(store.getSelection()).toEqual([legacyIndex[0], legacyIndex[2]])
    expect(store.getOrder()).toBe("alphabetical")
    expect([...data.keys()].some(key => key.startsWith("dutchVerbTrainer_"))).toBe(false)
  })

  it("does not overwrite data already saved in the new format", () => {
    const { storage } = memoryStorage({
      [LEGACY_KEYS.selection]: "[0]",
      [KEYS.selection]: '["zijn"]',
    })
    expect(createProgressStore(storage).getSelection()).toEqual(["zijn"])
  })

  it("legacyIndexesToIds tolerates junk", () => {
    expect(legacyIndexesToIds(null)).toEqual([])
    expect(legacyIndexesToIds("oops")).toEqual([])
    expect(legacyIndexesToIds('[1.5, "x", -1]')).toEqual([])
  })
})
