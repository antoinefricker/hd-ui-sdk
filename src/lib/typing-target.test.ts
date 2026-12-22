import { describe, expect, it } from "vitest"
import { isTypingTarget } from "./typing-target"

/** A target whose closest ancestor (or itself) matches `match`. */
const inside = (match: string) =>
  ({
    closest: (selector: string) =>
      selector.split(", ").includes(match) ? {} : null,
  }) as unknown as EventTarget

describe("isTypingTarget", () => {
  it.each([
    "input",
    "textarea",
    "select",
    "[contenteditable]:not([contenteditable='false'])",
    "[role='grid']",
  ])("is true inside %s: keys there are typed text", (match) => {
    expect(isTypingTarget(inside(match))).toBe(true)
  })

  it("is false elsewhere", () => {
    expect(isTypingTarget(inside("button"))).toBe(false)
    expect(isTypingTarget(null)).toBe(false)
  })
})
