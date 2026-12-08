/**
 * @file packages/app/src/session/session-frame.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { ParentProps } from "solid-js"

/** SessionRouteFrame — documented for Open MAGO Kit API/type reference. */
export function SessionRouteFrame(props: ParentProps<{ padded?: boolean }>) {
  return (
    <div
      class="relative flex size-full flex-col"
      classList={{
        "px-[var(--shell-inline-inset,8px)] pb-[var(--shell-bottom-inset,8px)] pt-[var(--shell-top-inset,8px)]":
          props.padded,
      }}
    >
      {props.children}
    </div>
  )
}

/** SessionPanelFrame — documented for Open MAGO Kit API/type reference. */
export function SessionPanelFrame(props: ParentProps<{ raised?: boolean }>) {
  return (
    <div
      data-mago-panel
      class="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-[10px] bg-v2-background-bg-base"
      classList={{
        "shadow-[var(--v2-elevation-raised)]": props.raised,
      }}
    >
      {props.children}
    </div>
  )
}
