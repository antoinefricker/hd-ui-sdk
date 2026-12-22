# Plan: slideshow about the project (Reveal.js)

Status: Done.

## Intent

A talk for fellow developers, presented from the repo:

1. **Show the four-layer split** (data, behavior, presentation, business logic) on a real component.
2. **Share feedback** on building it with UI SDK: what it gave for free, what we had to write, what surprised us.

Success: a listener can say where a new feature would go in the four layers, and has a grounded opinion on trying UI SDK.

## Decided with the author

- 15–20 minutes, about 12 slides.
- Presented locally from `npm run dev`. No PDF export, no hosting.
- Verdict on UI SDK (slide 12): **positive with reservations** — worth reusing for components with complex behavior, despite a few pitfalls and its beta version.
- The stray `spreadsheet-primitive.ts-E` is deleted as part of this plan.

## Language

Slides and speaker notes are in **French** (author's choice), an exception to convention 1. Code, comments, excerpts, file names, commit messages and this plan stay in English. `slides.html` declares `lang="fr"`. The storyline below is in English; its titles get translated in the slides.

## Approaches

| Approach | Trade-off |
|---|---|
| **`@revealjs/react`, slides in TSX** (chosen) | Official React bindings: the real `<Spreadsheet />` sits in a slide and code samples come from the real files. The package is young (0.2.x). |
| `reveal.js` alone, initialized in a `useEffect` | No extra package, but we would write and maintain the React lifecycle ourselves. |
| `reveal.js` with Markdown or HTML slides | Quickest to write, but no live component and copied code goes stale. |

`slides.html` is a second Vite entry rather than a route in the app, so Reveal's global CSS and keyboard handling never reach the spreadsheet page.

## Non-goals

Custom theme design, animations beyond fragments, PDF export, deployment, any change to the spreadsheet's behavior.

## Storyline

| # | Slide | Content | Live / code |
|---|---|---|---|
| 1 | Title | Project and goal of the exercise | |
| 2 | Demo | What the component does: navigate, edit, select, copy and paste | Live `<Spreadsheet />` |
| 3 | The problem | What ends up tangled in a component written in one file | |
| 4 | Four layers | Diagram: who owns what, and which way dependencies point | |
| 5 | Data | `CellId`, `SheetData` | `model/sheet.ts` |
| 6 | Business logic | Pure rules (`afterCommit`, `pasteBlock`), tested without a DOM | `model/sheet.ts`, `sheet.test.ts` |
| 7 | Behavior | `definePrimitive` composing grid focus, cell range and inline edit | `spreadsheet-primitive.ts` |
| 8 | Presentation | `createParts`, `usePart`, `data-*` attributes styled with Tailwind | `spreadsheet.tsx` |
| 9 | One gesture through the layers | Paste, from the DOM event to the screen | all four |
| 10 | Feedback: what worked | Grid focus, inline edit and focus return, range selection, Dialog | D2, D4, D11, D12 |
| 11 | Feedback: what bit us | Header parts need a unique `id`; `preventDefault` on header press; range kept after commit; keys lost before the editor mounts; no table component | D1, D4, D14, D16 |
| 12 | Takeaways | Positive with reservations: when we would use UI SDK again, its pitfalls and beta status, what stays our job | |

Data and business logic share `model/`: slides 5 and 6 say so plainly and show where the line is inside the file.

The feedback slides state only what `ui-sdk-decisions.md` and the code support. Slide 12 gives the verdict above. Speaker notes hold the talking points.

## Files

```
slides.html                      second HTML entry
src/slides/main.tsx              mounts the deck (imports ../index.css for tokens)
src/slides/deck.tsx              <Deck> config and slide order
src/slides/slides/*.tsx          one file per section: intro, layers, feedback
src/slides/excerpt.ts (+ test)   cuts a named excerpt out of a source file
src/slides/slides.css            slide typography on shadcn tokens
vite.config.ts                   add the second build input
```

## Design calls

- **Packages**: `reveal.js` (6.x) and `@revealjs/react`, with the highlight and notes plugins.
- **Code samples**: imported with Vite's `?raw` and cut by `excerpt(source, fromText, toText)`. It throws when a marker is not found, so a refactor breaks the test instead of showing wrong code. The source files get no marker comments.
- **Keyboard**: Reveal and the grid both use arrows, Home, End, Space and Escape, and Reveal also binds letters (B, F, H, J, K, L, N, O, P, S, V) that would start a cell edit. The demo is wrapped in `data-keyboard-capture`, and `keyboardCondition` returns `false` for events coming from inside it. Clicking outside the grid gives the keys back to the deck.
- **Touch**: the demo wrapper also gets `data-prevent-swipe`.
- **Look**: `reveal.css` only, no Reveal theme. Colors and fonts come from the app's tokens, so the live demo looks like the app.
- **UI SDK**: add D17 to `ui-sdk-decisions.md`. The deck engine is Reveal.js, not a UI SDK primitive: the talk needs speaker notes, highlighting and scaling, which are presentation-tool features rather than the component behavior this project studies.

## Steps

1. Delete the tracked leftover `src/features/spreadsheet/ui/spreadsheet-primitive.ts-E`. Install the packages. Read the `@revealjs/react` README and confirm `keyboardCondition`, plugin registration and `Code` against the installed version.
2. Add `slides.html`, `src/slides/main.tsx`, a two-slide deck and the second input in `vite.config.ts` (`build.rolldownOptions.input`).
3. **Spike the risk first**: put `<Spreadsheet />` in a slide and check keyboard isolation, drag selection under Reveal's scaling, and CSS conflicts. If scaling breaks dragging, show the demo in an `iframe` of `/` instead.
4. Write `excerpt` test first.
5. Write the slides in storyline order, with speaker notes.
6. Add D17, a "Slides" line in `README.md` and `CLAUDE.md` commands, the French exception in the `CLAUDE.md` language convention, and update the status here and in `index.md`.

## Verification

- `npm run typecheck && npm run lint && npm test && npm run build`; `dist/` contains both `index.html` and `slides.html`.
- In the browser at `/slides.html`:
  - Every slide fits at 1280×720, in light and dark.
  - In the demo slide: arrows, typing (including `b`, `f`, `s`), Escape, drag and copy/paste act on the grid only.
  - After clicking outside the grid, arrows move between slides again.
  - `S` opens the speaker notes.
- `/` behaves as before.
