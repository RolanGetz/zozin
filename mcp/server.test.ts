import { describe, expect, it } from "vitest"
import { practiceText } from "./server"
import { startPractice } from "./tools"

describe("practiceText", () => {
  it("tells the model the trainer is open and never contains the answers", () => {
    const text = practiceText(startPractice({ verbIds: ["lezen", "zweren-eed"] }))
    expect(text).toContain("trainer is now shown")
    expect(text).toContain("zweren-eed (een eed afleggen)")
    expect(text).toMatch(/do NOT quiz in chat/i)
    expect(text).not.toMatch(/\blas\b|gelezen|zwoer/)
  })
})
