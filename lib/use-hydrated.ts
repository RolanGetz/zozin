import { useSyncExternalStore } from "react"

const subscribe = () => () => {}

/** False during SSR and hydration, true afterwards. Lets components read browser-only state safely. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )
}
