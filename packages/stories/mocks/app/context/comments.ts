/**
 * @file packages/stories/mocks/app/context/comments.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { createSignal } from "solid-js"

type Comment = {
  id: string
  file: string
  selection: { start: number; end: number }
  comment: string
  time: number
}

const [list, setList] = createSignal<Comment[]>([])
const [focus, setFocus] = createSignal<{ file: string; id: string } | null>(null)
const [active, setActive] = createSignal<{ file: string; id: string } | null>(null)

/** useComments — documented for Open MAGO Kit API/type reference. */
export function useComments() {
  return {
    all: list,
    replace(next: Comment[]) {
      setList(next)
    },
    remove(file: string, id: string) {
      setList((current) => current.filter((item) => !(item.file === file && item.id === id)))
    },
    clear() {
      setList([])
      setFocus(null)
      setActive(null)
    },
    open(target: { file: string; id: string }) {
      setActive(target)
      setFocus(target)
    },
    focus,
    setFocus,
    active,
    setActive,
  }
}
