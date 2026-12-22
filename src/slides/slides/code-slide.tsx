import { Code, Slide } from "@revealjs/react"
import type { ReactNode } from "react"

export function CodeSlide({
  title,
  lead,
  code,
  notes,
}: {
  title: string
  lead?: string
  code: string
  notes: ReactNode
}) {
  return (
    <Slide>
      <h2>{title}</h2>
      {lead && <p className="muted">{lead}</p>}
      <Code language="typescript">{code}</Code>
      <aside className="notes">{notes}</aside>
    </Slide>
  )
}
