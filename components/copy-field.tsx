"use client"

import { useState } from "react"
import { Check, Copy } from "lucide-react"
import { Button } from "@/components/ui/button"

/** A read-only value (like the connector URL) with a copy button. */
export function CopyField({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard blocked: the value is still selectable by hand.
    }
  }

  return (
    <div className="flex items-center gap-2 rounded-lg border bg-muted/40 p-1.5 pl-3">
      <code className="min-w-0 flex-1 truncate font-mono text-sm select-all" aria-label={label}>
        {value}
      </code>
      <Button size="sm" variant="outline" onClick={() => void copy()} aria-label={`${label} kopiëren`}>
        {copied ? <Check /> : <Copy />}
        {copied ? "Gekopieerd" : "Kopieer"}
      </Button>
    </div>
  )
}
