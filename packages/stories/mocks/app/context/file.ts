/**
 * @file packages/stories/mocks/app/context/file.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export type FileSelection = {
  startLine: number
  startChar: number
  endLine: number
  endChar: number
}

/** SelectedLineRange — documented for Open MAGO Kit API/type reference. */
export type SelectedLineRange = {
  start: number
  end: number
}

/** selectionFromLines — documented for Open MAGO Kit API/type reference. */
export function selectionFromLines(selection?: SelectedLineRange): FileSelection | undefined {
  if (!selection) return undefined
  return {
    startLine: selection.start,
    startChar: 0,
    endLine: selection.end,
    endChar: 0,
  }
}

const pool = ["src/session/timeline.tsx", "src/session/composer.tsx", "src/composer/composer.tsx", "README.md"]

/** useFile — documented for Open MAGO Kit API/type reference. */
export function useFile() {
  return {
    tab(path: string) {
      return `file:${path}`
    },
    pathFromTab(tab: string) {
      if (!tab.startsWith("file:")) return ""
      return tab.slice(5)
    },
    load: async () => undefined,
    async searchFilesAndDirectories(query: string) {
      const text = query.trim().toLowerCase()
      if (!text) return pool
      return pool.filter((path) => path.toLowerCase().includes(text))
    },
  }
}
