/**
 * @file packages/ui/src/typography/wordmark/wordmark.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Show, type JSX } from "solid-js"
import { uuid } from "@opencode/util/uuid"

type WordmarkProps = {
  class?: string
  fade?: boolean
  muted?: boolean
  outline?: boolean
  style?: JSX.CSSProperties
}

/** Wordmark — documented for Open MAGO Kit API/type reference. */
export function Wordmark(props: WordmarkProps) {
  const id = uuid()

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 234 42"
      fill="none"
      classList={{
        [props.class ?? ""]: !!props.class,
        "overflow-visible [&_path]:[vector-effect:non-scaling-stroke]": props.outline,
      }}
      style={props.style}
      opacity={props.muted ? "0.4" : "1"}
    >
      <defs>
        <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="234" height="42">
          <rect x="0" y="0" width="234" height="42" fill="var(--v2-alpha-light-100)" />
          <rect x="210" y="0" width="24" height="42" fill="var(--v2-alpha-dark-100)" />
        </mask>
      </defs>
      <g mask={props.fade ? `url(#${id})` : undefined}>
        <Show
          when={props.outline}
          fallback={
            <>
              <text
                x="0"
                y="30"
                fill="var(--v2-text-text-accent)"
                font-size="26"
                letter-spacing="1"
                style={{
                  "font-family": "var(--font-family-mono)",
                  "font-weight": "var(--font-weight-bold)",
                  filter: "drop-shadow(0 0 5px color-mix(in srgb, var(--v2-text-text-accent) 35%, transparent))",
                }}
              >
                [M]
              </text>
              <text
                x="54"
                y="30"
                fill="var(--v2-text-text-accent)"
                font-size="26"
                letter-spacing="1"
                style={{
                  "font-family": "var(--font-family-mono)",
                  "font-weight": "var(--font-weight-medium)",
                  filter: "drop-shadow(0 0 5px color-mix(in srgb, var(--v2-text-text-accent) 35%, transparent))",
                }}
              >
                MAGO KIT
              </text>
            </>
          }
        >
          <g fill="none" stroke="var(--v2-text-text-accent)" stroke-width="1">
            <text
              x="0"
              y="30"
              font-size="26"
              letter-spacing="1"
              style={{ "font-family": "var(--font-family-mono)", "font-weight": "var(--font-weight-bold)" }}
            >
              [M]
            </text>
            <text
              x="54"
              y="30"
              font-size="26"
              letter-spacing="1"
              style={{ "font-family": "var(--font-family-mono)", "font-weight": "var(--font-weight-medium)" }}
            >
              MAGO KIT
            </text>
          </g>
        </Show>
      </g>
    </svg>
  )
}
