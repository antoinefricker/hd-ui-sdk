import { Slide } from "@revealjs/react"

import sheetSource from "@/features/spreadsheet/model/sheet.ts?raw"
import testSource from "@/features/spreadsheet/model/sheet.test.ts?raw"
import primitiveSource from "@/features/spreadsheet/ui/spreadsheet-primitive.ts?raw"
import viewSource from "@/features/spreadsheet/ui/spreadsheet.tsx?raw"
import { excerpt } from "../excerpt"
import { CodeSlide } from "./code-slide"

const dataCode = excerpt(
  sheetSource,
  "export const ROWS",
  "export type Position"
)

const businessCode = [
  excerpt(sheetSource, "export function pasteBlock", "return next === data") +
    "\n}",
  excerpt(testSource, 'it("clips what falls outside', "toEqual") + "\n})",
].join("\n\n")

const behaviorCode = [
  excerpt(primitiveSource, "export const spreadsheet", 'name: "spreadsheet"'),
  "  // state: active, range, editing, values",
  "  api: (context) => {",
  "    // …",
  excerpt(primitiveSource, "const grid = createGridFocus", "return true")
    .split("\n")
    .map((line) => "    " + line)
    .join("\n"),
  "      },",
  "    })",
  "    // …",
].join("\n")

const viewCode = [
  excerpt(viewSource, "const parts = createParts", "rowheader:") + "\n})",
  "",
  excerpt(viewSource, "return usePart(", "className: cn("),
  "      // … Tailwind classes",
  "    ),",
  "    " +
    excerpt(viewSource, "children: ({ value", "editing ? <CellInput")
      .split("\n")
      .join("\n      "),
  "    // …",
  "  },",
  '  "div"',
  ")",
].join("\n")

const pasteCode = [
  "// Behavior: the root slot receives the DOM event",
  excerpt(primitiveSource, "paste: (event", "paste: (event"),
  "",
  "// Behavior: read the clipboard, then call the pure rule",
  excerpt(primitiveSource, "paste(event: ClipboardEvent)", "})") + "\n}",
].join("\n")

export const layerSlides = [
  <Slide key="layers">
    <h2>Quatre couches</h2>
    <table>
      <thead>
        <tr>
          <th>Couche</th>
          <th>Responsabilité</th>
          <th>Fichier</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Présentation</td>
          <td>balisage et style</td>
          <td>
            <code>ui/spreadsheet.tsx</code>
          </td>
        </tr>
        <tr>
          <td>Comportement</td>
          <td>état, clavier, souris</td>
          <td>
            <code>ui/spreadsheet-primitive.ts</code>
          </td>
        </tr>
        <tr>
          <td>Logique métier</td>
          <td>règles pures</td>
          <td>
            <code>model/sheet.ts</code>
          </td>
        </tr>
        <tr>
          <td>Données</td>
          <td>types et forme de la feuille</td>
          <td>
            <code>model/sheet.ts</code>
          </td>
        </tr>
      </tbody>
    </table>
    <p>Présentation → comportement → modèle. Jamais l'inverse.</p>
    <aside className="notes">
      Données et logique métier partagent un fichier : la ligne de partage passe
      entre les types et les fonctions. Le modèle n'importe ni React ni UI SDK.
    </aside>
  </Slide>,

  <CodeSlide
    key="data"
    title="1. Les données"
    lead="model/sheet.ts, côté types : la forme de la feuille"
    code={dataCode}
    notes="Une feuille est un simple dictionnaire. Une cellule vide n'a pas d'entrée."
  />,
  <CodeSlide
    key="business"
    title="2. La logique métier"
    lead="model/sheet.ts aussi, côté fonctions pures, avec leurs tests"
    code={businessCode}
    notes="Des fonctions pures, testées sans DOM. Même principe pour afterCommit : où aller après Entrée ou Tab."
  />,
  <CodeSlide
    key="behavior"
    title="3. Le comportement"
    code={behaviorCode}
    notes="Une primitive definePrimitive compose trois comportements UI SDK. Elle possède l'état : pas de copie dans un useState."
  />,
  <CodeSlide
    key="view"
    title="4. La présentation"
    code={viewCode}
    notes="Les parts sont rendues sans style. L'état est exposé par des attributs data-* que Tailwind cible."
  />,
  <CodeSlide
    key="paste"
    title="Un collage, de couche en couche"
    lead="DOM → comportement → pasteBlock (modèle) → nouvelles données dans le store → cellules redessinées"
    code={pasteCode}
    notes="Le DOM émet paste ; le comportement lit le presse-papiers ; pasteBlock (modèle) calcule la nouvelle feuille ; le store la publie ; seules les cellules concernées se redessinent."
  />,
]
