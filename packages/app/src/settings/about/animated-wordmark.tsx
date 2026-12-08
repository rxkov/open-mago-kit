/**
 * @file packages/app/src/settings/about/animated-wordmark.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { createEffect, For, on, onCleanup } from "solid-js"
import { createStore } from "solid-js/store"
import { prefersReducedMotion } from "@opencode/ui/motion"

const target = ["[", "m", "]", "m", "a", "g", "o"] as const

const choices = ["[", "m", "]", "a", "g", "o"] as const

/** AnimatedWordmark — documented for Open MAGO Kit API/type reference. */
export function AnimatedWordmark(props: { active: boolean }) {
  const [state, setState] = createStore({ letters: [...target] })
  const timers = new Set<ReturnType<typeof setTimeout>>()

  createEffect(
    on(
      () => props.active,
      (active) => {
        timers.forEach(clearTimeout)
        timers.clear()

        if (!active || prefersReducedMotion()) {
          setState("letters", [...target])

          return
        }

        const starts = target.map(() => choices[Math.floor(Math.random() * choices.length)])
        const settles = target.map(() => 6 + Math.floor(Math.random() * 8))
        const last = Math.max(...settles)
        setState("letters", starts)

        Array.from({ length: last }, (_, index) => index + 1).forEach((tick) => {
          const timer = setTimeout(() => {
            setState(
              "letters",
              target.map((letter, index) =>
                tick >= settles[index] ? letter : choices[Math.floor(Math.random() * choices.length)],
              ),
            )
            timers.delete(timer)
          }, tick * 75)

          timers.add(timer)
        })
      },
    ),
  )

  onCleanup(() => timers.forEach(clearTimeout))

  return (
    <svg class="settings-about-wordmark" viewBox="0 0 234 42" aria-hidden="true">
      <defs>
        <symbol id="settings-about-letter-[" viewBox="0 0 24 42">
          <path class="settings-about-letter-shadow" d="M4 10H14V14H8V28H14V32H4V10Z" />
          <path d="M0 6H18V10H4V32H18V36H0V6Z" />
        </symbol>
        <symbol id="settings-about-letter-]" viewBox="0 0 24 42">
          <path class="settings-about-letter-shadow" d="M10 10H20V14H16V28H20V32H10V10Z" />
          <path d="M6 6H24V36H6V32H20V10H6V6Z" />
        </symbol>
        <symbol id="settings-about-letter-m" viewBox="0 0 24 42">
          <path class="settings-about-letter-shadow" d="M4 18L10 10H14L20 18V24L14 16H10L4 24V18Z" />
          <path d="M0 6H4V18L10 10H14L20 18V6H24V36H20V24L14 32H10L4 24V36H0V6Z" />
        </symbol>
        <symbol id="settings-about-letter-a" viewBox="0 0 24 42">
          <path class="settings-about-letter-shadow" d="M6 10H12L16 16H8L6 10ZM8 20H16V24H8V20Z" />
          <path d="M12 6H18L24 20V36H20V24H4V36H0V20L6 6H12ZM6 16L4 20H20L18 16H6Z" />
        </symbol>
        <symbol id="settings-about-letter-g" viewBox="0 0 24 42">
          <path class="settings-about-letter-shadow" d="M4 10H20V14H8V28H20V30H4V10Z" />
          <path d="M24 6H0V36H24V20H12V24H20V32H4V10H20V16H24V6Z" />
        </symbol>
        <symbol id="settings-about-letter-o" viewBox="0 0 24 42">
          <path class="settings-about-letter-shadow" d="M4 10H8V14H4V10ZM16 28H20V32H16V28Z" />
          <path d="M0 6H24V36H0V6ZM6 30V12H18V30H6Z" />
        </symbol>
      </defs>
      <For each={state.letters}>
        {(letter, index) => (
          <use href={`#settings-about-letter-${letter}`} x={index() * 30} width="24" height="42" />
        )}
      </For>
    </svg>
  )
}
