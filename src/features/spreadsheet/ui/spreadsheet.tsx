import { createParts, usePart, type PartProps } from "@ui-sdk/react/primitive"
import { cn } from "@/lib/utils"
import { columnLabel, COLS, ROWS, cellId } from "../model/sheet"
import { spreadsheet, type CellRenderState } from "./spreadsheet-primitive"

const parts = createParts(spreadsheet, {
  root: "div",
  row: "div",
  columnheader: "div",
  rowheader: "div",
})

const headerClass =
  "flex items-center justify-center border-r border-b bg-muted text-xs font-medium text-muted-foreground select-none data-active:bg-primary/10 data-active:text-foreground"

function Cell({
  row,
  col,
  className,
  ...props
}: { row: number; col: number } & PartProps<"div", CellRenderState>) {
  const id = cellId({ row, col })
  return usePart(
    spreadsheet,
    "cell",
    { id, row, col },
    {
      className: cn(
        "relative h-8 w-28 shrink-0 truncate border-r border-b bg-background px-2 text-sm leading-8 outline-none",
        "data-active:bg-primary/5 data-active:ring-2 data-active:ring-primary data-active:ring-inset",
        "data-selected:bg-primary/10 data-active:data-selected:bg-background",
        // Outline the range: an overlay draws only the sides the cell sits on.
        "before:pointer-events-none before:absolute before:inset-0 before:border-primary before:content-['']",
        "data-[range-edge~=bottom]:before:border-b-2 data-[range-edge~=top]:before:border-t-2",
        "data-[range-edge~=left]:before:border-l-2 data-[range-edge~=right]:before:border-r-2",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
        className as string
      ),
      children: ({ value, editing }: CellRenderState) =>
        editing ? <CellInput /> : value,
      ...props,
    } as PartProps<"div", CellRenderState>,
    "div"
  )
}

function CellInput() {
  return usePart(
    spreadsheet,
    "input",
    {},
    {
      className:
        "absolute inset-0 size-full bg-background px-2 text-sm outline-none select-text ring-2 ring-primary ring-inset",
    },
    "input"
  )
}

export function Spreadsheet({ className }: { className?: string }) {
  return (
    <parts.Root
      aria-label="Spreadsheet"
      className={cn(
        "inline-block max-h-[80vh] max-w-full touch-none overflow-auto rounded-md border-t border-l bg-background select-none",
        className
      )}
    >
      <parts.Row index={0} className="sticky top-0 z-10 flex">
        <div
          role="columnheader"
          aria-label="Row numbers"
          className={cn(headerClass, "h-8 w-10 shrink-0")}
        />
        {Array.from({ length: COLS }, (_, col) => (
          <parts.Columnheader
            key={col}
            id={`col:${col}`}
            col={col}
            className={cn(headerClass, "h-8 w-28 shrink-0")}
          >
            {columnLabel(col)}
          </parts.Columnheader>
        ))}
      </parts.Row>
      {Array.from({ length: ROWS }, (_, row) => (
        <parts.Row key={row} index={row + 1} className="flex">
          <parts.Rowheader
            id={`row:${row}`}
            row={row}
            className={cn(headerClass, "h-8 w-10 shrink-0")}
          >
            {row + 1}
          </parts.Rowheader>
          {Array.from({ length: COLS }, (_, col) => (
            <Cell key={col} row={row} col={col} />
          ))}
        </parts.Row>
      ))}
    </parts.Root>
  )
}
