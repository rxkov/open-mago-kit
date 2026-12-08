/**
 * @file packages/app/src/runtime/platform/keyboard.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { onCleanup, onMount } from "solid-js"

/** KeyboardInsets — documented for Open MAGO Kit API/type reference. */
export function KeyboardInsets() {
  onMount(() => {
    const viewport = window.visualViewport

    if (!viewport) return
    const root = document.documentElement

    const sync = () => {
      const active = document.activeElement

      const editing =
        active instanceof HTMLElement &&
        (active.isContentEditable || active.matches("input:not([readonly]), textarea:not([readonly])"))

      // iOS retains the home-indicator inset above its keyboard. Ignore pinch zoom
      // and small viewport changes from browser chrome, not just editor focus.
      const keyboard = editing && root.clientHeight - viewport.height * viewport.scale > 100

      if (keyboard) root.style.setProperty("--safe-area-inset-bottom", "0px")

      if (!keyboard) root.style.removeProperty("--safe-area-inset-bottom")
    }

    sync()
    viewport.addEventListener("resize", sync)
    window.addEventListener("resize", sync)
    document.addEventListener("focusin", sync)
    document.addEventListener("focusout", sync)
    onCleanup(() => {
      viewport.removeEventListener("resize", sync)
      window.removeEventListener("resize", sync)
      document.removeEventListener("focusin", sync)
      document.removeEventListener("focusout", sync)
      root.style.removeProperty("--safe-area-inset-bottom")
    })
  })

  return null
}
