import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import "reveal.js/reveal.css"
import "reveal.js/plugin/highlight/monokai.css"
import "../index.css"
import "./slides.css"
import { ThemeProvider } from "@/components/theme-provider.tsx"
import { Presentation } from "./deck.tsx"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <Presentation />
    </ThemeProvider>
  </StrictMode>
)
