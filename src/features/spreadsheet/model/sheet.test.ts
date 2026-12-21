import { describe, expect, it } from "vitest"
import {
  afterCommit,
  cellId,
  cellIdsInBounds,
  clearCells,
  columnLabel,
  pasteBlock,
  setCell,
} from "./sheet"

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

describe("cellIdsInBounds", () => {
  it("lists the ids of an inclusive rectangle, row by row", () => {
    expect(cellIdsInBounds({ top: 1, left: 0, bottom: 2, right: 1 })).toEqual([
      "A2",
      "B2",
      "A3",
      "B3",
    ])
  })
  it("returns one id for a single cell", () => {
    expect(cellIdsInBounds({ top: 0, left: 0, bottom: 0, right: 0 })).toEqual([
      "A1",
    ])
  })
})

describe("clearCells", () => {
  it("removes the given cells without mutating", () => {
    const data = { A1: "x", B1: "y", C1: "z" }
    expect(clearCells(data, ["A1", "C1", "D9"])).toEqual({ B1: "y" })
    expect(data).toEqual({ A1: "x", B1: "y", C1: "z" })
  })
})

describe("pasteBlock", () => {
  it("writes rows starting at the origin", () => {
    const next = pasteBlock({}, { row: 1, col: 1 }, [
      ["a", "b"],
      ["c", "d"],
    ])
    expect(next).toEqual({ B2: "a", C2: "b", B3: "c", C3: "d" })
  })
  it("clips what falls outside the grid", () => {
    const next = pasteBlock({}, { row: 19, col: 9 }, [
      ["a", "b"],
      ["c", "d"],
    ])
    expect(next).toEqual({ J20: "a" })
  })
  it("empty values clear existing cells and ragged rows are fine", () => {
    const next = pasteBlock({ A1: "old", B1: "keep" }, { row: 0, col: 0 }, [
      [""],
      ["x", "y"],
    ])
    expect(next).toEqual({ B1: "keep", A2: "x", B2: "y" })
  })
  it("does not mutate the input", () => {
    const data = { A1: "x" }
    pasteBlock(data, { row: 0, col: 0 }, [["y"]])
    expect(data).toEqual({ A1: "x" })
  })
})
