import { describe, expect, it } from "vitest"
import { deckMayHandleKey } from "./keyboard"

const eventFrom = (insideCapture: boolean) =>
  ({
    target: {
      closest: (selector: string) =>
        insideCapture && selector === "[data-keyboard-capture]" ? {} : null,
    },
  }) as unknown as KeyboardEvent

describe("deckMayHandleKey", () => {
  it("leaves keys to a region that captures the keyboard", () => {
    expect(deckMayHandleKey(eventFrom(true))).toBe(false)
  })

  it("handles keys from anywhere else", () => {
    expect(deckMayHandleKey(eventFrom(false))).toBe(true)
  })

  it("handles keys whose target is not an element", () => {
    expect(deckMayHandleKey({ target: null } as KeyboardEvent)).toBe(true)
  })
})
