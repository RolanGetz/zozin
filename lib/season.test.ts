import { describe, expect, it } from "vitest"
import { isHolidaySeason } from "./season"

describe("isHolidaySeason", () => {
  // Belgium is UTC+1 in winter, so its midnight is 23:00 UTC the day before.
  it.each([
    ["2026-12-06T22:59:59Z", false],
    ["2026-12-06T23:00:00Z", true],
    ["2026-12-31T12:00:00Z", true],
    ["2027-01-06T22:59:59Z", true],
    ["2027-01-06T23:00:00Z", false],
    ["2027-07-15T12:00:00Z", false],
  ])("%s → %s", (iso, expected) => {
    expect(isHolidaySeason(new Date(iso))).toBe(expected)
  })
})
