const TYPING_TARGETS = [
  "input",
  "textarea",
  "select",
  "[contenteditable]:not([contenteditable='false'])",
  // A grid cell starts an edit on any character.
  "[role='grid']",
].join(", ")

/** Whether a key pressed on `target` is typed text, not an app shortcut. */
export function isTypingTarget(target: EventTarget | null) {
  const element = target as Partial<Element> | null
  return Boolean(element?.closest?.(TYPING_TARGETS))
}
