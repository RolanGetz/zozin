import type { OrderMode } from "@/core/session"
import legacyIndex from "@/data/legacy-index.json"

/** The subset of the Web Storage API we use; lets tests pass an in-memory fake. */
export type KeyValueStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">

export type ProgressStore = {
  getSelection(): string[]
  saveSelection(ids: string[]): void
  getOrder(): OrderMode
  saveOrder(mode: OrderMode): void
  /** Verbs answered wrong and not answered right since. */
  getMistakes(): string[]
  saveMistakes(ids: string[]): void
}

export const KEYS = {
  selection: "zozin.selection.v2",
  order: "zozin.order.v2",
  mistakes: "zozin.mistakes.v2",
} as const

/** Keys of the first version, which stored positions in the JSON array instead of ids. */
export const LEGACY_KEYS = {
  selection: "dutchVerbTrainer_selectedVerbIndexes",
  order: "dutchVerbTrainer_orderMode",
  mistakes: "dutchVerbTrainer_mistakes",
  practiceMode: "dutchVerbTrainer_practiceMode",
} as const

const LEGACY_INDEX: readonly string[] = legacyIndex

function parseStringArray(raw: string | null): string[] {
  if (!raw) return []
  try {
    const value: unknown = JSON.parse(raw)
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : []
  } catch {
    return []
  }
}

/** Old format: JSON array of indexes into the original verb list. */
export function legacyIndexesToIds(raw: string | null): string[] {
  if (!raw) return []
  try {
    const value: unknown = JSON.parse(raw)
    if (!Array.isArray(value)) return []
    const ids = value
      .filter((n): n is number => Number.isInteger(n))
      .map(n => LEGACY_INDEX[n])
      .filter((id): id is string => id !== undefined)
    return [...new Set(ids)]
  } catch {
    return []
  }
}

/** Never throws: storage can be missing or blocked (private mode, disabled cookies). */
export function createProgressStore(storage: KeyValueStorage | null): ProgressStore {
  const get = (key: string): string | null => {
    try {
      return storage?.getItem(key) ?? null
    } catch {
      return null
    }
  }
  const set = (key: string, value: string) => {
    try {
      storage?.setItem(key, value)
    } catch {
      // Quota exceeded or blocked: the trainer still works, it just won't remember.
    }
  }
  const remove = (key: string) => {
    try {
      storage?.removeItem(key)
    } catch {}
  }

  // One-time migration from the index-based format.
  const migrate = (key: string, legacyKey: string) => {
    const legacy = get(legacyKey)
    if (legacy === null) return
    if (get(key) === null) set(key, JSON.stringify(legacyIndexesToIds(legacy)))
    remove(legacyKey)
  }
  migrate(KEYS.selection, LEGACY_KEYS.selection)
  migrate(KEYS.mistakes, LEGACY_KEYS.mistakes)
  const legacyOrder = get(LEGACY_KEYS.order)
  if (legacyOrder !== null) {
    if (get(KEYS.order) === null) set(KEYS.order, legacyOrder.includes("inOrder") ? "alphabetical" : "random")
    remove(LEGACY_KEYS.order)
  }
  remove(LEGACY_KEYS.practiceMode)

  return {
    getSelection: () => parseStringArray(get(KEYS.selection)),
    saveSelection: ids => set(KEYS.selection, JSON.stringify(ids)),
    getOrder: () => (get(KEYS.order) === "alphabetical" ? "alphabetical" : "random"),
    saveOrder: mode => set(KEYS.order, mode),
    getMistakes: () => parseStringArray(get(KEYS.mistakes)),
    saveMistakes: ids => set(KEYS.mistakes, JSON.stringify(ids)),
  }
}

let browserStore: ProgressStore | undefined

/** Lazily bound to localStorage; call only in the browser (effects, event handlers). */
export function getBrowserProgressStore(): ProgressStore {
  if (!browserStore) {
    let storage: KeyValueStorage | null = null
    try {
      storage = window.localStorage
    } catch {}
    browserStore = createProgressStore(storage)
  }
  return browserStore
}
