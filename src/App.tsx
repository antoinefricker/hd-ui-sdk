import { ShortcutsDialog } from "@/features/spreadsheet/ui/shortcuts-dialog"
import { Spreadsheet } from "@/features/spreadsheet/ui/spreadsheet"

export function App() {
  return (
    <main className="mx-auto flex min-h-svh max-w-6xl flex-col gap-4 p-6">
      <h1 className="text-xl font-semibold">
        Aisselle : French touch Excel with a smell
      </h1>
      <ShortcutsDialog />
      <Spreadsheet />
    </main>
  )
}

export default App
