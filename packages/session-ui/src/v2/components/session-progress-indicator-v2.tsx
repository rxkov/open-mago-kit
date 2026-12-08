/**
 * @file packages/session-ui/src/v2/components/session-progress-indicator-v2.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { type ComponentProps } from "solid-js"
import { Spinner } from "@opencode/ui/spinner"
import "./session-progress-indicator-v2.css"

// The app's one activity spinner, shared by the activity chip, subagent rows, task cards and loading tabs.
/** SessionProgressIndicatorV2 — documented for Open MAGO Kit API/type reference. */
export function SessionProgressIndicatorV2(props: ComponentProps<typeof Spinner>) {
  return (
    <Spinner
      {...props}
      width={props.width ?? 16}
      height={props.height ?? 16}
      data-component="session-progress-indicator-v2"
      aria-hidden={props["aria-hidden"] ?? "true"}
    />
  )
}
