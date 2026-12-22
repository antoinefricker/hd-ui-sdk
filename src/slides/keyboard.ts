/**
 * Reveal's `keyboardCondition`: the deck ignores keys coming from a region that
 * needs them itself (the live spreadsheet).
 */
export function deckMayHandleKey(event: KeyboardEvent) {
  const target = event.target as Partial<Element> | null
  return !target?.closest?.("[data-keyboard-capture]")
}
