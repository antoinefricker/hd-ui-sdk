# UI SDK decisions

One entry per UX/UI implementation decision. Rule: use UI SDK as much as possible, and say why when we don't.
Sources: `node_modules/@ui-sdk/react/docs/core.md` (`createGridFocus`, `createInlineEdit`, `definePrimitive`), `rendering.md`.

## D1. Compose a custom primitive instead of looking for a Table component

- **Decision**: `definePrimitive("spreadsheet")` in `ui/spreadsheet-primitive.ts`, rendered with `createParts` / `usePart`.
- **UI SDK**: `definePrimitive`, `createParts`, `usePart` (`@ui-sdk/react/primitive`).
- **Why**: UI SDK ships no table/grid component. A primitive keeps state and behavior out of the markup, which is the separation this project is about.
- **Rejected**: hand-written `onKeyDown` handlers on a `<table>`: they would re-implement focus rules UI SDK already provides.

## D2. Cell navigation with `createGridFocus`

- **Decision**: arrows, Home/End, Ctrl+Home/End and Page Up/Down come from `createGridFocus({ key: "active", rows, cols })`.
- **UI SDK**: `createGridFocus`; cell slot wires `tabIndex`, `keydown`, `bind`.
- **Why**: every row has the same columns (10×20), which is the case `createGridFocus` is built for. It gives one Tab stop for the whole grid, stops at the edges without scrolling the page, and follows RTL.
- **Rejected**: `createRovingFocus` with a custom `move`: only needed for grids whose rows/columns change.

## D3. Mouse selection and the active cell

- **Decision**: `pointerdown` calls `api.grid.focus(cell, { reason: "item-press" })`. The active cell exposes `data-active` from `grid.isActive`, and the headers of the active row/column get `data-active` from state. Styled with Tailwind `data-active:` variants.
- **UI SDK**: `grid.focus`, `grid.isActive`, `selects({ active: byCell })`.
- **Why**: `data-active` stays on the cell when focus is elsewhere (docs: "Keep the Active Cell Marked"). `selects` limits re-rendering to the two cells involved, so 200 cells stay cheap.
- **Rejected**: `:focus` styling only (the highlight would disappear when focus leaves the grid); a separate `selected` state in React (duplicates what the primitive already owns).

## D4. Editing with `createInlineEdit`

- **Decision**: Enter, F2 or typing a character starts an edit; double-click too. Escape restores the old value; Enter and Tab commit. State key `editing` holds the cell id. `commit` writes through the pure `setCell` from `model/sheet.ts`.
- **UI SDK**: `createInlineEdit` (`keydown`, `dblclick`, `inputKeydown`, `bindInput`, `end`).
- **Why**: it already implements start keys (including type-to-replace as in a spreadsheet), IME-safe Enter, Escape-to-cancel, and sending focus back to the cell when the editor unmounts, which is where a hand-written version usually loses focus.
- **Rejected**: a local `useState` draft with our own `onKeyDown`/`onBlur` (more code, focus bugs); `contentEditable` cells.
- **Known limit**: when a key arrives before the input has mounted and focused, the keypress is swallowed by the cell handler. This only shows with synthetic, instant typing (browser automation).

## D5. Sharing keys between grid and editor

- **Decision**: the cell's `keydown` returns early while an edit is open, then offers the key to `edit.keydown`, then to `grid.keydown`.
- **UI SDK**: `keydown` returns `true` when it handled the key; the docs show this chaining ("Share the Keys").
- **Why**: while the input is open, arrows must move the caret, not the active cell.

## D6. Enter and Tab after a commit

- **Decision**: in the input slot, `api.inputKeydown` calls `edit.inputKeydown`, then moves with `grid.focus`: Enter down, Shift+Enter up, Tab right, Shift+Tab left, wrapping across rows. The move rules are the pure function `afterCommit` (unit-tested).
- **UI SDK**: `edit.inputKeydown` (returns `true` after saving, "Move On with Tab") and `grid.focus` ("Move Focus from Code"); the docs' price-table example does the same.
- **Why**: UI SDK leaves the destination to us by design; keeping the rule in `model/` keeps it testable and free of React.
- **At the last cell**: the commit happens and focus stays on the cell (no wrap to A1).

## D7. Tab outside edit mode leaves the grid

- **Decision**: when not editing, Tab and Shift+Tab are not intercepted, so they leave the grid.
- **UI SDK**: `createGridFocus` gives the grid a single Tab stop and documents "Tab leaves the grid".
- **Why**: avoids a keyboard trap (WAI-ARIA grid pattern). The brief's "navigation with Tab" is met while editing (Tab commits and moves right); plain navigation uses the arrows.
- **Rejected**: capturing Tab to step cell by cell outside edit mode (Excel-like, but traps keyboard users, and contradicts the one-Tab-stop design).

## D8. State lives in the primitive store, not in a React hook

- **Decision**: the plan listed a `model/use-sheet.ts` hook. We dropped it: `values`, `active` and `editing` live in the primitive's store. Business rules stay in pure functions in `model/sheet.ts`.
- **UI SDK**: `context.store`, `createInlineEdit`'s `key`/`value`/`commit` options.
- **Why**: `createGridFocus` and `createInlineEdit` already read and write that store; mirroring it in React state would create two sources of truth.

## D9. Roles and ARIA

- **Decision**: slots declare `role` (grid, row, columnheader, rowheader, gridcell); we add `aria-rowcount`, `aria-colcount`, `aria-rowindex`, `aria-colindex` and a per-cell `aria-label` such as "B3".
- **UI SDK**: slot `attrs`; the `grid` role pattern from the docs.
- **Why**: header row and column are not focusable cells, so counts include them (+1) and indexes are offset.

## D10. Presentation is shadcn tokens + Tailwind

- **Decision**: styles use shadcn theme tokens (`border`, `muted`, `primary`, `ring`) and `data-*` variants; no UI SDK stylesheet.
- **UI SDK**: parts render unstyled and expose state as data attributes ("Styling and Animation").
- **Why**: keeps the shadcn visual identity while UI SDK only owns behavior. The editor is a plain `<input>` part (`bindInput` requires the element it manages), not the shadcn `Input`, so the input slot's behavior is bound directly.

## D11. Keyboard tips in a UI SDK Dialog

- **Decision**: the tips moved from an inline paragraph to a modal opened by a floating button at the top right (`ui/shortcuts-dialog.tsx`).
- **UI SDK**: `Dialog`, `DialogTrigger`, `DialogBackdrop`, `DialogContent`, `DialogTitle`, `DialogDescription`, `DialogClose` from `@ui-sdk/react/dialog`.
- **Why**: the Dialog already handles focus moving in, Escape, outside press and returning focus to the trigger, and names the dialog from its title/description. It is a non-blocking surface for help: the sheet keeps its own state and active cell while the modal is open.
- **Rejected**: shadcn `Dialog` (Radix): works, but duplicates behavior UI SDK provides and the project's rule is UI SDK first; a hand-made `<div>` overlay (no focus management).
- **Styling**: parts render unstyled, so classes use shadcn tokens (`background`, `border`, `muted`). The tips are a `<dl>` of `<kbd>` keys.

## D12. Range selection with `createCellRange`

- **Decision**: the sheet keeps a `range` key next to `active`; cells send `keydown`, `pointerdown` and `bind` to `range.*` instead of `grid.*`. The slot `selects` adds `byCellRange`, and `attrs` spreads `range.cellAttrs`.
- **UI SDK**: `createCellRange` ("Select a block of cells by dragging, or with Shift and the arrows"): drag, Shift+click, Shift+arrows, Shift+Ctrl+arrows, Shift+Home/End, Shift+Space, Ctrl+Space, Ctrl+A, Escape, edge attributes, screen reader announcements, autoscroll while dragging. `range.bind` and `range.keydown` already include grid focus, so `grid.*` is not called for the same event.
- **Why**: it covers every requested gesture with one behavior and re-renders only the cells that join, leave or border the range.
- **Rejected**: an `anchor` in `createGridFocus.onMove` (the "Select a Range" recipe: no drag, no whole row/column shortcuts, no edge attributes, no announcements); `createSelection` (selects items by id, not a 2-D rectangle); `bindDrag` directly (what `createCellRange` is built on).

## D13. Drawing the selection

- **Decision**: `data-selected` tints the cells; an absolutely positioned `::before` overlay draws a border only on the sides listed in `data-range-edge`, so the outline surrounds the block rather than each cell. The active cell keeps its ring and a plain background inside a range. The root gets `select-none touch-none`, as the docs require for dragging.
- **UI SDK**: `cellAttrs` (`aria-selected`, `data-selected`, `data-range-edge`).
- **Why**: styling stays in Tailwind variants on the SDK's data attributes; the SDK owns the state, we own the look.
- **Rejected**: a box-shadow per cell side (several shadows overwrite each other in one property).

## D14. Header clicks select a whole column or row

- **Decision**: a press on a column letter or row number focuses the first cell of that column or row, then calls `range.selectColumns` or `range.selectRows`. Shift extends from the active column or row without moving focus. Headers call `preventDefault` on `pointerdown` so the browser does not take the focus back.
- **UI SDK**: `range.selectColumns` / `selectRows` ("These calls change the range without moving focus"), `grid.focus`.
- **Why**: without the explicit focus call the keyboard would stay on an unrelated cell. Header highlighting now reads `range.bounds(state)`, which falls back to the active cell when there is no range.
- **Gotcha**: header parts need a unique `id` prop (`col:3`, `row:5`), like cells. Without it all headers share one instance and the handler sees the props of the last render (the last column or row).

## D15. Clear, copy and paste

- **Decision**: Delete and Backspace clear the range (our own handler, UI SDK has none). `copy` and `paste` are handlers on the root slot: `range.text` builds the TSV, `textToCells` parses it, and `model/pasteBlock` writes it from the top-left of the selection, clipped to the grid.
- **UI SDK**: `range.text`, `textToCells` ("Copy and Paste").
- **Why**: the clipboard format is the one spreadsheets use, and clipping and clearing stay pure and unit-tested in `model/`.
- **Rejected**: cut (out of scope), pasting a single value over the whole range (a block pastes once, as in the V1-style "origin only" rule).

## D16. Editing and ranges

- **Decision**: typing, Enter or F2 over a range edits only the active cell. Committing with Enter or Tab clears the range (`range.select(null)`) before moving, and Escape in the editor cancels the edit and keeps the range. While editing, range pointer, key, header and clipboard handlers are ignored.
- **UI SDK**: `range.keydown` lets letters, digits, Enter and plain Space pass through; `range.select(null)`.
- **Why**: a stale range left behind after a commit would make Delete clear cells the user no longer sees as selected.
- **A11y**: the root declares `aria-multiselectable="true"`; cells get `aria-selected` from `cellAttrs`.

## D17. The slide deck uses Reveal.js, not a UI SDK primitive

- **Decision**: the talk in `slides.html` is built with `reveal.js` and `@revealjs/react`. The live demo is the unchanged `<Spreadsheet />`; `keyboardCondition` keeps the deck away from keys coming from it.
- **UI SDK**: none for the deck itself.
- **Why**: a talk needs speaker notes, code highlighting and scaling to the screen. Those are presentation-tool features, not the component behavior this project studies.
- **Rejected**: a `definePrimitive` slideshow with grid focus or a carousel: a nice exercise, but most of the work would be rebuilding a presentation tool.

## D18. The theme shortcut ignores keys typed in the grid

- **Decision**: the `d` shortcut of `theme-provider.tsx` skips any target inside `[role='grid']`, as it already skipped form fields (`lib/typing-target.ts`).
- **UI SDK**: none. The theme provider is outside the spreadsheet primitive; the `grid` role the primitive declares is what identifies it.
- **Why**: typing `d` on a cell started an edit and also switched the theme.
- **Rejected**: stopping propagation in the cell handler (hides every key from the rest of the page).

## D19. The logo is a plain decorative image

- **Decision**: `assets/logo-aisselles.png` sits beside the title in the app header, above it on the title slide, and is the favicon of both pages, with an empty `alt`.
- **UI SDK**: none. UI SDK's `Avatar` handles loading and fallback for user pictures; a bundled logo needs neither.
- **Why**: the title next to it already names the app, so the image adds nothing for a screen reader.
