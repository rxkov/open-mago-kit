/**
 * @file packages/merman/src/core/text-lines.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export interface DiagramTextRun {
  text: string
  italic: boolean
}

/** DiagramTextLine — documented for Open MAGO Kit API/type reference. */
export interface DiagramTextLine {
  text: string
  runs: DiagramTextRun[]
}

/** parseDiagramTextLines — documented for Open MAGO Kit API/type reference. */
export function parseDiagramTextLines(value: string): DiagramTextLine[] {
  return value.split(/<br\s*\/?>/i).map((line) => {
    const runs: DiagramTextRun[] = []
    const source = line.trim()
    const tag = /<\/?(?:i|em)\s*>/gi
    let italic = false
    let offset = 0

    for (const match of source.matchAll(tag)) {
      if (match.index > offset) runs.push({ text: source.slice(offset, match.index), italic })
      italic = !match[0].startsWith("</")
      offset = match.index + match[0].length
    }
    if (offset < source.length) runs.push({ text: source.slice(offset), italic })

    return { text: runs.map((run) => run.text).join(""), runs }
  })
}

/** splitDiagramLines — documented for Open MAGO Kit API/type reference. */
export function splitDiagramLines(value: string): string[] {
  return parseDiagramTextLines(value).map((line) => line.text)
}
