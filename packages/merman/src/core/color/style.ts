/**
 * @file packages/merman/src/core/color/style.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { RGBA } from "@opentui/core"

/** DiagramRgb — documented for Open MAGO Kit API/type reference. */
export type DiagramRgb = readonly [number, number, number]
/** DiagramFadeStep — documented for Open MAGO Kit API/type reference. */
export type DiagramFadeStep = 1 | 2 | 3 | 4 | 5

/** DIAGRAM_FADE_STEPS — documented for Open MAGO Kit API/type reference. */
export const DIAGRAM_FADE_STEPS = [1, 2, 3, 4, 5] as const satisfies readonly DiagramFadeStep[]

/** numberedStyleKeys — documented for Open MAGO Kit API/type reference. */
export function numberedStyleKeys<Prefix extends string, Step extends number>(
  prefix: Prefix,
  steps: readonly Step[],
): Array<`${Prefix}${Step}`> {
  return steps.map((step) => `${prefix}${step}` as `${Prefix}${Step}`)
}

/** rgba — documented for Open MAGO Kit API/type reference. */
export function rgba(rgb: DiagramRgb): RGBA {
  return RGBA.fromInts(rgb[0], rgb[1], rgb[2], 255)
}

/** blendColor — documented for Open MAGO Kit API/type reference. */
export function blendColor(from: RGBA, to: RGBA, amount: number): RGBA
/** blendColor — documented for Open MAGO Kit API/type reference. */
export function blendColor(from: RGBA | undefined, to: RGBA | undefined, amount: number): RGBA | undefined
/** blendColor — documented for Open MAGO Kit API/type reference. */
export function blendColor(from: RGBA | undefined, to: RGBA | undefined, amount: number): RGBA | undefined {
  if (!from && !to) return undefined
  if (!from) return to
  if (!to) return from

  const [fromR, fromG, fromB, fromA] = from.toInts()
  const [toR, toG, toB, toA] = to.toInts()
  const mix = (left: number, right: number) => left + (right - left) * amount

  return RGBA.fromInts(mix(fromR, toR), mix(fromG, toG), mix(fromB, toB), mix(fromA, toA))
}

/** colorsEqual — documented for Open MAGO Kit API/type reference. */
export function colorsEqual(left?: RGBA, right?: RGBA): boolean {
  if (!left || !right) return left === right
  return left.equals(right)
}

/** createColorRampTheme — documented for Open MAGO Kit API/type reference. */
export function createColorRampTheme<Style extends string>(
  styles: readonly Style[],
  from: RGBA,
  to: RGBA,
): Record<Style, RGBA>
/** createColorRampTheme — documented for Open MAGO Kit API/type reference. */
export function createColorRampTheme<Style extends string>(
  styles: readonly Style[],
  from: RGBA | undefined,
  to: RGBA | undefined,
): Record<Style, RGBA | undefined>
/** createColorRampTheme — documented for Open MAGO Kit API/type reference. */
export function createColorRampTheme<Style extends string>(
  styles: readonly Style[],
  from: RGBA | undefined,
  to: RGBA | undefined,
): Record<Style, RGBA | undefined> {
  return Object.fromEntries(
    styles.map((style, index) => [style, blendColor(from, to, (index + 1) / (styles.length + 1))]),
  ) as Record<Style, RGBA | undefined>
}
