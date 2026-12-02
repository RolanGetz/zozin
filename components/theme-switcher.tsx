"use client"

import { useRef } from "react"
import { useTheme } from "next-themes"
import { Circle, Laptop, Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useHydrated } from "@/lib/use-hydrated"

const OPTIONS = [
  { value: "light", label: "Licht", Icon: Sun },
  { value: "dark", label: "Donker", Icon: Moon },
  { value: "system", label: "Systeem", Icon: Laptop },
] as const

const MENU_ID = "theme-menu"

/**
 * Theme menu on the native Popover API: the browser opens it, closes it on Escape or a click
 * outside, so the header (on every page) ships no menu library.
 * Browsers with CSS anchor positioning place the menu under the button; others centre it.
 */
export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme()
  const mounted = useHydrated()
  const menu = useRef<HTMLDivElement>(null)

  const Current = OPTIONS.find(o => o.value === theme)?.Icon ?? Laptop

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Thema kiezen"
        popoverTarget={MENU_ID}
        className="[anchor-name:--theme-switcher]"
      >
        {mounted ? <Current className="text-muted-foreground" /> : <span className="size-4" />}
      </Button>
      <div
        ref={menu}
        id={MENU_ID}
        popover="auto"
        role="group"
        aria-label="Thema"
        className="min-w-[8rem] rounded-md border bg-popover p-1 text-popover-foreground shadow-md supports-[position-area:bottom]:m-0 supports-[position-area:bottom]:mt-1 supports-[position-area:bottom]:[inset:auto] supports-[position-area:bottom]:[position-anchor:--theme-switcher] supports-[position-area:bottom]:[position-area:bottom_span-left]"
      >
        {OPTIONS.map(({ value, label, Icon }) => (
          <button
            key={value}
            type="button"
            aria-pressed={mounted ? theme === value : undefined}
            onClick={() => {
              setTheme(value)
              menu.current?.hidePopover()
            }}
            className="relative flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pr-2 pl-8 text-sm outline-hidden select-none hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground"
          >
            <span className="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center">
              {mounted && theme === value && <Circle className="size-2 fill-current" />}
            </span>
            <Icon className="size-4 shrink-0 text-muted-foreground" />
            {label}
          </button>
        ))}
      </div>
    </>
  )
}
