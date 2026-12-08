/**
 * @file packages/app/src/session/header/session-header.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { createMediaQuery } from "@solid-primitives/media"
import { Show } from "solid-js"

/** SessionHeaderSpacer — documented for Open MAGO Kit API/type reference. */
export function SessionHeaderSpacer(props: { visible: boolean }) {
  const isDesktop = createMediaQuery("(min-width: 768px)")

  return (
    <Show when={isDesktop() && props.visible}>
      <div class="size-7 shrink-0" aria-hidden />
    </Show>
  )
}
