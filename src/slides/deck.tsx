import { Deck } from "@revealjs/react"
import RevealHighlight from "reveal.js/plugin/highlight"
import RevealNotes from "reveal.js/plugin/notes"

import { deckMayHandleKey } from "./keyboard"
import { feedbackSlides } from "./slides/feedback"
import { introSlides } from "./slides/intro"
import { layerSlides } from "./slides/layers"

const config = {
  width: 1280,
  height: 720,
  margin: 0.04,
  hash: true,
  keyboardCondition: deckMayHandleKey,
}

const plugins = [RevealHighlight, RevealNotes]

export function Presentation() {
  return (
    <Deck config={config} plugins={plugins}>
      {introSlides}
      {layerSlides}
      {feedbackSlides}
    </Deck>
  )
}
