# Plan: mini-spreadsheet V1 (shadcn/ui + UI SDK)

## Context
The `hd-ui-sdk` repo is a Vite + React 19 + Tailwind 4 + shadcn scaffold (Radix base, Nova preset) with only `Button`. Goal: a 10×20 spreadsheet fully usable from the keyboard, separating data / behavior / presentation / business logic, as a learning vehicle for UI SDK (`vercel-labs/ui`).

Finding: the project was not initialized with `--base ui-sdk`; we keep Radix and add UI SDK as a dependency (`@ui-sdk/core`, `@ui-sdk/react`, needs React ≥ 19, OK). UI SDK ships no Table component: a grid is built with `definePrimitive` + `createGridFocus` (official demo `examples/behaviors/react/grid-focus.tsx`) and rendered with `createParts` / `usePart` from `@ui-sdk/react/primitive`. `createGridFocus` fits because every row has the same number of columns.

## Repo conventions (to write into CLAUDE.md)
1. **Language**: all communication inside the repo (code, comments, docs, commit messages, plans) is in English.
2. **Plans**: every plan is stored as `./documentation/<index>-<title>.md` (zero-padded index, kebab-case title, e.g. `01-spreadsheet-v1.md`), and `./documentation/index.md` is updated with a link and one-line summary each time a plan is added or its status changes.
3. **UI SDK rule**: for every UX/UI implementation decision, make the best possible use of UI SDK (read `node_modules/@ui-sdk/react/docs/llms.txt` first) and justify the choice in `./documentation/ui-sdk-decisions.md` (decision, UI SDK behavior used or reason for not using one, alternatives rejected).

## Documentation deliverables
- `CLAUDE.md` (uppercase so Claude Code loads it; a lowercase `claude.md` would not be on case-sensitive filesystems): stack, commands, 4-layer architecture, and the three conventions above.
- `documentation/index.md`: plan index (table: #, title, status, link).
- `documentation/01-spreadsheet-v1.md`: this plan, copied in as the first step of implementation.
- `documentation/ui-sdk-decisions.md`: one short ADR-style entry per decision, filled in as we implement.

## Architecture (`src/features/spreadsheet/`)
- `model/sheet.ts` — pure data/business logic: `CellId`, `SheetData` (`Record<CellId,string>`), `columnLabel(i)` (A…Z, AA…), `cellId(row,col)`, `ROWS=20`, `COLS=10`. No React.
- `model/use-sheet.ts` — state: values + edit state machine (`idle | editing{cell, draft, original}`), actions `startEdit`, `commit`, `cancel`.
- `ui/spreadsheet-primitive.ts` — behavior: `definePrimitive("spreadsheet")` with `createGridFocus({ key: "active", rows, cols })`; slots `root` (role=grid), `row`, `columnheader`, `rowheader`, `cell` (role=gridcell, `tabindex` from `api.grid.tabIndex`, `selects({active: byCell})`, `pointerdown → api.grid.focus`, `bind → api.grid.bind`).
- `ui/spreadsheet.tsx`, `ui/cell.tsx` — presentation: `createParts`/`usePart`, Tailwind with shadcn tokens (`border`, `muted`, `ring`, `primary`), UI SDK `data-*` state attributes for the active cell, active row/column headers highlighted. Edit input uses shadcn `Input` (`npx shadcn@latest add input`).
- `src/App.tsx` mounts `<Spreadsheet />`.

## V1 features → UI SDK mapping
| Requirement | Approach |
|---|---|
| Headers A–J, rows 1–20 | `columnheader`/`rowheader` slots, `aria-rowcount/colcount`, cell `aria-label` ("B3") |
| Mouse selection | `pointerdown` → `api.grid.focus(cell, {reason:"item-press"})` |
| Arrow keys, Home/End, Ctrl+Home/End | `createGridFocus.keydown` (RTL-aware, no page scroll at edges) |
| Active cell highlight | `api.grid.isActive` / data attribute + `selects` (only the 2 affected cells re-render) |
| Edit a cell | Enter / F2 / printable key starts edit; input replaces cell content |
| Enter validates | commit, then `api.grid.focus` on the cell below |
| Escape cancels | restore original value, return focus to the cell (evaluate `createFocusRecovery` / `keepFocus` for focus restoration when the input unmounts) |
| Tab / Shift+Tab | commit if editing, then focus next/previous cell (wrapping rows); on the very last/first cell let Tab leave the grid (no keyboard trap). `createGridFocus` does not handle Tab: documented as a justified gap |

Each row yields an entry in `ui-sdk-decisions.md`, including where UI SDK provides nothing (editing, Tab) and why.

## Steps
1. Create `documentation/01-spreadsheet-v1.md` (this plan), `documentation/index.md`, `CLAUDE.md`, and the `ui-sdk-decisions.md` skeleton.
2. `npm i @ui-sdk/core @ui-sdk/react`; `npx shadcn@latest add input`; read `node_modules/@ui-sdk/react/docs/llms.txt` and `core.md` (confirm exact `createGridFocus` API and handled keys, `createFocusRecovery`).
3. Implement `model/`, then the primitive, then the UI, then wire `App.tsx`.
4. Fill in `ui-sdk-decisions.md` as decisions are made; mark the plan "done" in `index.md`.
5. Tests: `@ui-sdk/core/testing` WAI-ARIA grid conformance via Vitest + Testing Library if feasible; otherwise unit tests for `model/sheet.ts` only.

## Verification
- `npm run typecheck && npm run lint && npm run build`.
- `npm run dev`, then in the in-app browser: click a cell; arrows around the whole perimeter (no page scroll, no leaving the grid); Enter/F2/typing to edit; Enter commits and moves down; Escape restores the old value; Tab/Shift+Tab move forward/back; Tab from the last cell leaves the grid.
- Success criterion: the full scenario works without a mouse and focus is never lost after commit/cancel.
