import { describe, expect, it } from "vitest"
import { afterCommit, cellId, columnLabel, setCell } from "./sheet"

describe("columnLabel", () => {
  it("labels columns like a spreadsheet", () => {
    expect(columnLabel(0)).toBe("A")
    expect(columnLabel(9)).toBe("J")
    expect(columnLabel(25)).toBe("Z")
    expect(columnLabel(26)).toBe("AA")
    expect(columnLabel(701)).toBe("ZZ")
    expect(columnLabel(702)).toBe("AAA")
  })
})

describe("cellId", () => {
  it("builds A1-style ids", () => {
    expect(cellId({ row: 0, col: 0 })).toBe("A1")
    expect(cellId({ row: 19, col: 9 })).toBe("J20")
  })
})

describe("setCell", () => {
  it("sets, replaces and removes without mutating", () => {
    const a = setCell({}, "A1", "x")
    expect(a).toEqual({ A1: "x" })
    expect(setCell(a, "A1", "")).toEqual({})
    expect(a).toEqual({ A1: "x" })
  })
})

describe("afterCommit", () => {
  it("Enter goes down, Shift+Enter up, stopping at the edges", () => {
    expect(afterCommit({ row: 0, col: 2 }, "Enter", false)).toEqual({
      row: 1,
      col: 2,
    })
    expect(afterCommit({ row: 19, col: 2 }, "Enter", false)).toBeNull()
    expect(afterCommit({ row: 0, col: 2 }, "Enter", true)).toBeNull()
  })
  it("Tab goes right and wraps to the next row", () => {
    expect(afterCommit({ row: 0, col: 3 }, "Tab", false)).toEqual({
      row: 0,
      col: 4,
    })
    expect(afterCommit({ row: 0, col: 9 }, "Tab", false)).toEqual({
      row: 1,
      col: 0,
    })
    expect(afterCommit({ row: 1, col: 0 }, "Tab", true)).toEqual({
      row: 0,
      col: 9,
    })
    expect(afterCommit({ row: 19, col: 9 }, "Tab", false)).toBeNull()
    expect(afterCommit({ row: 0, col: 0 }, "Tab", true)).toBeNull()
  })
})
