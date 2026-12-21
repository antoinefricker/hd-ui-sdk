import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@ui-sdk/react/dialog"
import { CircleHelpIcon, XIcon } from "lucide-react"

type Shortcut = [keys: string, action: string]

const groups: { title: string; shortcuts: Shortcut[] }[] = [
  {
    title: "Move and edit",
    shortcuts: [
      ["Arrow keys", "Move the active cell"],
      ["Home / End", "First / last cell of the row"],
      ["Ctrl + Home / End", "First / last cell of the sheet"],
      ["Enter, F2 or typing", "Edit the active cell"],
      ["Enter", "Commit and move down (Shift: up)"],
      ["Tab", "Commit and move right (Shift: left)"],
      ["Escape", "Cancel the edit"],
    ],
  },
  {
    title: "Select",
    shortcuts: [
      ["Shift + arrows", "Extend the selection"],
      ["Shift + Ctrl + arrows", "Extend to the edge of the sheet"],
      ["Shift + Space", "Select the rows"],
      ["Ctrl + Space", "Select the columns"],
      ["Ctrl + A", "Select every cell"],
      ["Escape", "Collapse the selection"],
      ["Delete / Backspace", "Clear the selected cells"],
      ["Ctrl + C / V", "Copy / paste the selection"],
    ],
  },
]

export function ShortcutsDialog() {
  return (
    <Dialog>
      <DialogTrigger
        aria-label="Keyboard tips"
        className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border bg-background text-foreground shadow-md hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <CircleHelpIcon aria-hidden="true" className="size-5" />
      </DialogTrigger>
      <DialogBackdrop className="fixed inset-0 bg-black/50" />
      <DialogContent className="fixed inset-0 m-auto h-fit w-[min(50rem,calc(100vw-2rem))] rounded-lg border bg-background p-8 text-foreground shadow-xl backdrop:bg-black/50">
        <DialogTitle className="text-lg font-semibold">
          Keyboard tips
        </DialogTitle>
        <DialogDescription className="mt-2 text-sm text-muted-foreground">
          The whole sheet can be used without a mouse.
        </DialogDescription>
        <div className="mt-6 grid gap-8 sm:grid-cols-2">
          {groups.map(({ title, shortcuts }) => (
            <section key={title}>
              <h3 className="mb-4 text-sm font-medium">{title}</h3>
              <dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-3 gap-y-4 text-sm">
                {shortcuts.map(([keys, action]) => (
                  <div key={keys} className="contents">
                    <dt>
                      <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-xs">
                        {keys}
                      </kbd>
                    </dt>
                    <dd className="text-muted-foreground">{action}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
        <DialogClose
          aria-label="Close"
          className="absolute top-3 right-3 inline-flex size-8 items-center justify-center rounded-md hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <XIcon aria-hidden="true" className="size-4" />
        </DialogClose>
      </DialogContent>
    </Dialog>
  )
}
