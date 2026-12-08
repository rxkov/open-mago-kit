/**
 * @file packages/session-ui/component-tests/file-viewer.fixture.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { render } from "solid-js/web"
import { createSignal } from "solid-js"
import type { SelectedLineRange } from "@pierre/diffs"
import { File } from "../src/components/file"
import { normalize } from "../src/components/session-diff"

const source = (lines: number, revision = 0) =>
  Array.from(
    { length: lines },
    (_, index) => `const value${index} = ${index % 10 === 0 ? index + revision : index}\n`,
  ).join("")

const [overflow, setOverflow] = createSignal<"wrap" | "scroll">("wrap")

const [contents, setContents] = createSignal("")

const [selected, setSelected] = createSignal<SelectedLineRange | null>(null)

const [commented, setCommented] = createSignal<SelectedLineRange[]>([])

let first: Element | null = null

const ends: (SelectedLineRange | null)[] = []

const comments: SelectedLineRange[] = []

/** controls — documented for Open MAGO Kit API/type reference. */
export const controls = {
  setOverflow,
  setSelected,
  setCommented,
  /** Every range `onLineSelectionEnd` reported, in order. */
  ends: () => ends.map((range) => (range ? { start: range.start, end: range.end } : null)),
  /** Every range the Add comment toolbar reported, in order. */
  comments: () => comments.map((range) => ({ start: range.start, end: range.end })),
  append: (line: string) => setContents((value) => value + line),
  // Keep the first Pierre host so a later check can tell an in-place update from a rebuild.
  keepHost: () => (first = document.querySelector("[data-testid='file-viewer-fixture'] diffs-container")),
  sameHost: () =>
    first !== null && first === document.querySelector("[data-testid='file-viewer-fixture'] diffs-container"),
  clearDiff: () => {},
  /** The inline min-height the viewer pins on its container while a draw replaces rows. */
  pinnedHeight: () =>
    document.querySelector<HTMLElement>("[data-testid='file-viewer-fixture'] div:has(> diffs-container)")?.style
      .minHeight,
}

function host() {
  const element = document.createElement("div")
  element.dataset.testid = "file-viewer-fixture"
  element.style.cssText =
    "position: fixed; inset: 0 auto auto 0; z-index: 1; width: 800px; height: 400px; overflow: auto"
  document.body.appendChild(element)

  return element
}

/** mountTextViewer — documented for Open MAGO Kit API/type reference. */
export function mountTextViewer(lines: number) {
  setContents(source(lines))
  render(
    () => (
      <File
        mode="text"
        file={{ name: "a.ts", contents: contents() }}
        overflow={overflow()}
        enableLineSelection
        selectedLines={selected()}
        commentedLines={commented()}
        onLineSelectionEnd={(range) => ends.push(range)}
        onCommentSelection={(range) => comments.push(range)}
      />
    ),
    host(),
  )
}

/** A plain diff of `lines` lines; `controls.clearDiff()` then makes both sides identical, which draws no rows. */
export function mountChangingDiff(lines: number) {
  const [after, setAfter] = createSignal(source(lines, 1))
  controls.clearDiff = () => setAfter(source(lines))
  render(
    () => (
      <File
        mode="diff"
        fileDiff={
          normalize({ file: "a.ts", before: source(lines), after: after(), additions: 0, deletions: 0 }).fileDiff
        }
        diffStyle="unified"
      />
    ),
    host(),
  )
}

/** mountDiffViewer — documented for Open MAGO Kit API/type reference. */
export function mountDiffViewer(lines: number) {
  const view = normalize({ file: "a.ts", before: source(lines), after: source(lines, 1), additions: 0, deletions: 0 })
  render(
    () => (
      <File
        mode="diff"
        fileDiff={view.fileDiff}
        diffStyle="unified"
        expandUnchanged
        enableLineSelection
        selectedLines={selected()}
      />
    ),
    host(),
  )
}
