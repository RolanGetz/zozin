import { describe, expect, it } from "vitest"
import { practiceText, SERVER_INSTRUCTIONS } from "./server"
import { startPractice } from "./tools"

describe("practiceText", () => {
  it("tells the model the trainer is open and never contains the answers", () => {
    const text = practiceText(startPractice({ verbIds: ["lezen", "zweren-eed"] }))
    expect(text).toContain("trainer is now shown")
    expect(text).toContain("zweren-eed (een eed afleggen)")
    expect(text).toContain("not in chat")
    expect(text).not.toMatch(/\blas\b|gelezen|zwoer/)
  })
})

// Directory review (Anthropic, 3.12.2026): describe what the tools do, don't script the model's replies.
describe("texts for the model", () => {
  it("describe the trainer without telling the model how long to reply or when to wait", () => {
    const texts = [SERVER_INSTRUCTIONS, practiceText(startPractice({ verbIds: ["lezen"] }))]
    for (const text of texts) {
      expect(text).toContain("result")
      expect(text).not.toMatch(/short (encouraging )?sentence|one sentence|\bwait\b|\breply with\b/i)
    }
  })
})
