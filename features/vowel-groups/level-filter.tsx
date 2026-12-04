"use client"

import { useState } from "react"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

export const ROWS_ID = "rijtjes"

type Level = "all" | "B1"

/**
 * "Alle / B1", like on /lijst. The page is static and lists every verb (so search engines see
 * all of them); this only sets data-level on the rows container and CSS hides the rest.
 */
export function LevelFilter() {
  const [level, setLevel] = useState<Level>("all")
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      value={level}
      onValueChange={value => {
        if (!value) return
        setLevel(value as Level)
        document.getElementById(ROWS_ID)?.setAttribute("data-level", value)
      }}
      aria-label="Niveau"
    >
      <ToggleGroupItem value="all" className="px-3">
        Alle
      </ToggleGroupItem>
      <ToggleGroupItem value="B1" className="px-3">
        B1
      </ToggleGroupItem>
    </ToggleGroup>
  )
}
