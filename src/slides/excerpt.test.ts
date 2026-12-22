import { describe, expect, it } from "vitest"
import { excerpt } from "./excerpt"

const source = `const a = 1

  export function f() {
    return a
  }

export const b = 2
`

describe("excerpt", () => {
  it("returns the lines between the two markers, inclusive and dedented", () => {
    expect(excerpt(source, "function f", "}")).toBe(
      "export function f() {\n  return a\n}"
    )
  })

  it("returns one line when both markers are on it", () => {
    expect(excerpt(source, "const b", "= 2")).toBe("export const b = 2")
  })

  it("throws when the start marker is missing", () => {
    expect(() => excerpt(source, "function g", "}")).toThrow("function g")
  })

  it("throws when the end marker does not follow the start", () => {
    expect(() => excerpt(source, "const b", "return")).toThrow("return")
  })
})
