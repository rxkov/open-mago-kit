/**
 * @file services/site/src/client/dom.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { clientStrings } from "./strings"

// Small helpers for the static pages' script (entry.ts) and their islands.

/** $ — documented for Open MAGO Kit API/type reference. */
export const $ = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document) =>
  root.querySelector<T>(selector)
/** $$ — documented for Open MAGO Kit API/type reference. */
export const $$ = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document) => [
  ...root.querySelectorAll<T>(selector),
]
/** on — documented for Open MAGO Kit API/type reference. */
export const on = <K extends keyof DocumentEventMap>(
  type: K,
  listener: (event: DocumentEventMap[K]) => void,
  options?: AddEventListenerOptions,
) => document.addEventListener(type, listener, options)
/** The element an event happened on, for `closest` (a text node's parent). */
export const target = (event: Event) =>
  (event.target instanceof Element ? event.target : (event.target as Node | null)?.parentElement) ?? document.body
/** site — documented for Open MAGO Kit API/type reference. */
export const site = $("[data-site]")!
/** html — documented for Open MAGO Kit API/type reference. */
export const html = document.documentElement
/** reducedMotion — documented for Open MAGO Kit API/type reference. */
export const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches
/** wait — documented for Open MAGO Kit API/type reference. */
export const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

let strings: Record<string, string> | undefined

/** One of `clientStrings` with its {{params}} filled in. */
export function t(key: (typeof clientStrings)[number], params?: Record<string, string>) {
  strings ??= JSON.parse(site.dataset.strings ?? "{}") as Record<string, string>
  return (strings[key] ?? key).replace(/\{\{(\w+)\}\}/g, (raw, name: string) => params?.[name] ?? raw)
}
