import { Spreadsheet } from "@/features/spreadsheet/ui/spreadsheet"

export function App() {
  return (
    <main className="mx-auto flex min-h-svh max-w-6xl flex-col gap-4 p-6">
      <h1 className="text-xl font-semibold">Mini spreadsheet</h1>
      <p className="text-sm text-muted-foreground">
        Arrows to move, Enter / F2 / typing to edit, Enter to commit, Escape to
        cancel, Tab to commit and move right.
      </p>
      <Spreadsheet />
    </main>
  )
}

export default App
