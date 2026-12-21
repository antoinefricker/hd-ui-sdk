import { ShortcutsDialog } from "@/features/spreadsheet/ui/shortcuts-dialog"
import { Spreadsheet } from "@/features/spreadsheet/ui/spreadsheet"

export function App() {
  return (
    <main className="mx-auto flex min-h-svh max-w-6xl flex-col gap-4 p-6">
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-xl font-semibold">
          Aisselle : French touch Excel with a smell
        </h1>
        <ShortcutsDialog />
      </header>
      <Spreadsheet />
    </main>
  )
}

export default App
