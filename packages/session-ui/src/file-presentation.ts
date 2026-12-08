/**
 * @file packages/session-ui/src/file-presentation.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export type PresentationFileDiff = {
  file?: string
  patch?: string
  before?: string
  after?: string
  additions: number
  deletions: number
  status?: "added" | "deleted" | "modified"
}

/** PresentationFileContent — documented for Open MAGO Kit API/type reference. */
export type PresentationFileContent = {
  type: "text" | "binary"
  content: string
  encoding?: "base64"
  mimeType?: string
}

type FilePartSourceText = {
  value: string
  start: number
  end: number
}

/** FilePartSource — documented for Open MAGO Kit API/type reference. */
export type FilePartSource =
  | { type: "file"; text: FilePartSourceText; path: string }
  | {
      type: "symbol"
      text: FilePartSourceText
      path: string
      range: { start: { line: number; character: number }; end: { line: number; character: number } }
      name: string
      kind: number
    }
  | { type: "resource"; text: FilePartSourceText; clientName: string; uri: string }
