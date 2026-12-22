/**
 * The lines of `source` from the first one containing `from` to the next one
 * containing `to`, dedented. Throws when a marker is missing, so that a slide
 * never silently shows the wrong code.
 */
export function excerpt(source: string, from: string, to: string) {
  const lines = source.split("\n")
  const start = lines.findIndex((line) => line.includes(from))
  if (start === -1) throw new Error(`excerpt: "${from}" not found`)
  const end = lines.findIndex((line, i) => i >= start && line.includes(to))
  if (end === -1) throw new Error(`excerpt: "${to}" not found after "${from}"`)

  const block = lines.slice(start, end + 1)
  const indent = Math.min(
    ...block.filter((line) => line.trim()).map((line) => line.search(/\S/))
  )
  return block.map((line) => line.slice(indent)).join("\n")
}
