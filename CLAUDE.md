# hd-ui-sdk

Mini spreadsheet built with React 19, TypeScript, Tailwind CSS 4, shadcn/ui (Radix base, Nova preset) and UI SDK (`@ui-sdk/core`, `@ui-sdk/react`).
The goal is to learn how to build an advanced UI component by keeping four layers apart: data, behavior, presentation and business logic.

## Commands

- `npm run dev` — start the Vite dev server (app at `/`, slides at `/slides.html`)
- `npm run typecheck` — TypeScript check
- `npm run lint` — ESLint
- `npm run build` — typecheck + production build
- `npm test` — unit tests (Vitest)

## Architecture (`src/features/spreadsheet/`)

- `model/` — pure data and business logic (no React, no UI SDK): cell ids, column labels, cell navigation rules.
- `ui/spreadsheet-primitive.ts` — behavior: a UI SDK primitive (`definePrimitive`) composing `createGridFocus` and `createInlineEdit`. It owns the state.
- `ui/*.tsx` — presentation: parts rendered with `createParts`/`usePart`, styled with Tailwind and shadcn tokens.

## Conventions

1. **Language**: all communication inside the repo (code, comments, documentation, commit messages, plans) is in English. One exception: the text and speaker notes of the slides (`src/slides/`, `slides.html`) are in French.
2. **Plans**: store every plan as `./documentation/<index>-<title>.md` (zero-padded index, kebab-case title, e.g. `01-spreadsheet-v1.md`). Update the plan index `./documentation/index.md` (link, one-line summary, status) whenever a plan is added or its status changes.
3. **UI SDK first**: for every UX/UI implementation decision, make the best possible use of UI SDK. Before deciding, read `node_modules/@ui-sdk/react/docs/llms.txt` and search `node_modules/@ui-sdk/react/docs/core.md` by heading (read `rendering.md` too when building a component). Justify each decision in `./documentation/ui-sdk-decisions.md`: the decision, the UI SDK behavior used (or why none was), and the alternatives rejected.
