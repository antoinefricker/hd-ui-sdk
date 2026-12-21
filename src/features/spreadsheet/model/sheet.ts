export const ROWS = 20
export const COLS = 10

/** A1-style id, e.g. "B3". */
export type CellId = string
export type SheetData = Record<CellId, string>
export type Position = { row: number; col: number }

/** 0 -> "A", 25 -> "Z", 26 -> "AA". */
export function columnLabel(index: number): string {
  let label = ""
  let n = index
  while (n >= 0) {
    label = String.fromCharCode(65 + (n % 26)) + label
    n = Math.floor(n / 26) - 1
  }
  return label
}

export function cellId({ row, col }: Position): CellId {
  return `${columnLabel(col)}${row + 1}`
}

/** Returns a new sheet with the cell set. Empty text removes the cell. */
export function setCell(data: SheetData, id: CellId, text: string): SheetData {
  const next = { ...data }
  if (text === "") delete next[id]
  else next[id] = text
  return next
}

/**
 * Where the selection goes after an edit is committed.
 * Enter goes down (Shift: up); Tab goes right (Shift: left), wrapping across rows.
 * Returns null when there is nowhere to go.
 */
export function afterCommit(
  from: Position,
  key: "Enter" | "Tab",
  shift: boolean,
  rows = ROWS,
  cols = COLS
): Position | null {
  const step = shift ? -1 : 1
  if (key === "Enter") {
    const row = from.row + step
    return row >= 0 && row < rows ? { row, col: from.col } : null
  }
  const index = from.row * cols + from.col + step
  if (index < 0 || index >= rows * cols) return null
  return { row: Math.floor(index / cols), col: index % cols }
}

/** Inclusive rectangle of cells, zero-based. Same shape as UI SDK's `CellBounds`. */
export type Bounds = {
  top: number
  left: number
  bottom: number
  right: number
}

/** Ids of every cell of a rectangle, row by row. */
export function cellIdsInBounds({
  top,
  left,
  bottom,
  right,
}: Bounds): CellId[] {
  const ids: CellId[] = []
  for (let row = top; row <= bottom; row++) {
    for (let col = left; col <= right; col++) ids.push(cellId({ row, col }))
  }
  return ids
}

/** Returns a new sheet without the given cells. */
export function clearCells(data: SheetData, ids: CellId[]): SheetData {
  const next = { ...data }
  for (const id of ids) delete next[id]
  return next
}

/**
 * Writes a block of text starting at `origin` (its top-left cell).
 * Whatever falls outside the grid is dropped; empty text clears the cell.
 */
export function pasteBlock(
  data: SheetData,
  origin: Position,
  block: string[][],
  rows = ROWS,
  cols = COLS
): SheetData {
  let next = data
  block.forEach((line, dr) => {
    line.forEach((text, dc) => {
      const row = origin.row + dr
      const col = origin.col + dc
      if (row >= rows || col >= cols) return
      next = setCell(next, cellId({ row, col }), text)
    })
  })
  return next === data ? { ...data } : next
}
