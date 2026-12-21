# Plan: multi-cell selection (keyboard and mouse)

Status: Done. Decisions are recorded in `ui-sdk-decisions.md` (D12–D16).

## Context
V1 has a single active cell (`createGridFocus`, state key `active`). This plan adds a rectangular range selection, driven by the mouse (drag, Shift+click, header clicks) and the keyboard (Shift+arrows and friends), and the first actions that operate on a range (clear, copy, paste).

Finding: UI SDK ships `createCellRange` (`core.md#createcellrange`), built to sit next to `createGridFocus`. It covers exactly the requested interaction surface:

- **State**: a `range: CellRange | null` field, `{ anchor, end }`; `null` means "the active cell is the whole selection".
- **Mouse**: `pointerdown` starts a drag, dragging selects every cell between press and pointer, Shift+press stretches the range, a drag near the edge autoscrolls.
- **Keyboard**: Shift+Arrow, Shift+Ctrl+Arrow (to the edge), Shift+Home/End, Shift+Ctrl+Home/End, Shift+Space (rows), Ctrl+Space (columns), Ctrl+A (all), Escape (back to the active cell).
- **Rendering**: `cellAttrs` gives `aria-selected`, `data-selected` and `data-range-edge` (`"top left"`…); `byCellRange` re-renders only the cells that join, leave or sit on the moving border.
- **A11y**: screen reader announcements for keyboard changes ("2 rows by 3 columns selected").
- **Clipboard helpers**: `range.text`, `textToCells`.

So the work is mostly wiring and presentation; the only business logic we own is what to do *with* a range (clear, paste).

## Goals
1. Select a block by dragging; stretch it with Shift+click.
2. Select a block from the keyboard with Shift+arrows (and the shortcuts above).
3. Click a column letter or row number to select the whole column or row.
4. The selection is visible (tint + outline), the active cell stays distinguishable, headers reflect the range.
5. Delete/Backspace clears every cell of the range; Ctrl/Cmd+C copies it as TSV; Ctrl/Cmd+V pastes a block from the active cell, clipped to the grid.
6. Everything V1 does keeps working (edit, Enter/Tab commit and move, Escape, single Tab stop).

## Non-goals
Multi-range selection (Ctrl+click), fill handle / drag-to-fill, cut, undo/redo, formulas, column or row resizing, virtualization.

## Layers (same split as V1)
| Layer | File | Change |
|---|---|---|
| Data / business logic | `model/sheet.ts` (+ tests) | `clearCells(data, ids)`, `pasteBlock(data, origin, rows)` (clip to `ROWS`×`COLS`), helper to list the `CellId`s of a bounds rectangle. Pure, no React, no UI SDK. |
| Behavior | `ui/spreadsheet-primitive.ts` | Add `range` state key + `createCellRange`; route cell keydown/pointerdown/bind through it; add header slot handlers, `copy`/`paste`/Delete handlers. |
| Presentation | `ui/spreadsheet.tsx`, `ui/shortcuts-dialog.tsx` | Selection tint and outline via `data-selected` / `data-range-edge`, header highlighting, root `user-select: none` + `touch-action: none`, new shortcut rows. |

## Design calls (flagged so they can be changed)
- **Range state lives in the primitive store** next to `active` and `editing` (same reasoning as D8): `createCellRange` reads/writes it.
- **`range.*` replaces `grid.*` on cells**: `range.keydown` forwards ordinary navigation to the grid, `range.bind` also binds grid focus, `range.pointerdown` makes the cell active. We do not call both for the same event (per the docs).
- **Key order in the cell slot**: `editing → ignore`, then `edit.keydown` (Enter/F2/typing), then Delete/Backspace on the range, then `range.keydown`. Printable keys, Enter and plain Space pass through `range.keydown` by design, so typing over a range edits the **active cell only**.
- **Editing and ranges**: starting an edit keeps the range in state but the pointer/keys guard (`editing !== null`) still blocks range changes while the input is open. Committing with Enter/Tab moves the active cell, which clears the range (default `createCellRange` behavior). Escape in the input cancels the edit only; the next Escape clears the range.
- **Headers**: clicking a column letter focuses the first cell of that column and calls `range.selectColumns(col)`; same for rows with `selectRows(row)`. `selectColumns` alone does not move focus, so without the focus call the keyboard would stay elsewhere. Shift+click on a header extends from the active column/row. Headers are not focusable (unchanged, D9).
- **Header highlight** switches from "active row/col" to "rows/cols touched by `range.bounds(state)`" (falls back to the active cell, so V1 look is preserved with no range).
- **Active cell** keeps its ring while the rest of the range is tinted, as in Excel/Sheets; `data-selected` is absent for a single-cell selection, so the active ring remains the only mark in that case.
- **A11y**: root gets `aria-multiselectable="true"`; cells get `aria-selected` from `cellAttrs` (this also fixes the missing attribute on the single-selection grid); announcements use the SDK default English wording.
- **Clipboard**: handlers on the root slot (`copy`, `paste`); `paste` writes through `model/pasteBlock` so clipping stays testable. Cut is out of scope.

## Steps
1. Read `core.md` sections `createCellRange`, `createGridFocus` (Select a Range, keyboard table), `createAutoscroll`; confirm `copy`/`paste` slot events and `aria-multiselectable` handling. Note any divergence from this plan here.
2. **Model (tests first)**: `cellIdsInBounds`, `clearCells`, `pasteBlock` in `model/sheet.ts` with unit tests (clipping at right/bottom edges, empty strings remove cells, single value paste, ragged rows).
3. **Behavior**: extend `SpreadsheetState` with `range`; create `createCellRange` after `createGridFocus`; update the cell slot (`selects: selects({ active: byCell, range: byCellRange })`, `attrs` spread `api.range.cellAttrs`, `keydown`/`pointerdown`/`bind` through `range`); add header `pointerdown` handlers; add `copy`/`paste` on root; add `clearRange` action (Delete/Backspace).
4. **Presentation**: Tailwind variants `data-selected:bg-primary/10` and `data-[range-edge~=top]:border-t-primary`-style outline; keep active ring; header `data-active` driven by range bounds; root `select-none touch-none`; shortcut dialog rows (Shift+arrows, Shift+Space, Ctrl+Space, Ctrl+A, Esc, Delete, copy/paste).
5. **Docs**: add `ui-sdk-decisions.md` entries (D12+): `createCellRange` over a hand-rolled anchor in `onMove` (the docs' "Select a Range" recipe), header selection via `selectRows/selectColumns`, clipboard via `range.text`/`textToCells`, Delete as our own handler (UI SDK provides none), `aria-multiselectable`. Update `index.md` status when done.
6. Verify (below), then mark the plan Done.

## Alternatives rejected
- **Hand-rolled anchor in `createGridFocus.onMove`** (docs recipe: `anchor` in state, `shift` flag): works for Shift+arrows and Shift+click but gives no drag, no whole row/column shortcuts, no edge attributes and no announcements; we would rebuild `createCellRange` badly.
- **`createSelection`** (list-style multi-select by item id): models sets of items, not a 2-D rectangle; Shift-range semantics would not follow rows/columns.
- **`bindDrag` directly**: lower level; `createCellRange` already builds on it with threshold, autoscroll and cell hit-testing.

## Risks / things to check while implementing
- `dblclick` to edit still fires after a `pointerdown` that now starts a drag.
- Clicking another cell while editing: today the input's `focusout` commits; make sure the range pointerdown guard does not swallow or double-handle it.
- Drag over a cell being edited (input present) and pointer capture interplay.
- Tab leaving the grid (D7) is unaffected: `range.keydown` does not handle Tab.
- `paste` target: the root must receive clipboard events; confirm focus on a cell (child) bubbles `copy`/`paste` to the root slot.

## Verification
- `npm run typecheck && npm run lint && npm test && npm run build`.
- `npm run dev`, in the in-app browser:
  - Drag from B2 to D5: block tinted, outline on the border only, active cell ringed, headers B–D and 2–5 highlighted.
  - Shift+click extends; Shift+arrows grow/shrink; Shift+Ctrl+arrows reach the edge; Ctrl+A selects all; Escape collapses to the active cell.
  - Click column letter / row number selects the whole column / row; keyboard continues from there.
  - Type over a range: only the active cell enters edit mode; Enter commits, range clears, focus moves down.
  - Delete clears the range; copy then paste elsewhere reproduces the block and is clipped at the grid edge; paste into Excel/Sheets works as TSV.
  - Regression: V1 scenario (arrows, Enter/F2/typing, Escape restores, Tab/Shift+Tab, Tab leaves grid).
- Success criterion: every selection gesture works with the mouse alone and with the keyboard alone, with no focus loss.

## Divergences found while implementing
- Header parts need a unique `id` prop; without it all headers share one instance and handlers see the last header's props (D14).
- Header `pointerdown` must call `preventDefault`, otherwise the browser moves focus back to the page after `grid.focus`.
- Committing an edit explicitly clears the range; `grid.focus` alone leaves it in state (D16).
