/**
 * @file packages/ui/src/layout/divider/divider.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { type ComponentProps, splitProps } from "solid-js"
import "./divider.css"

/** DividerProps — documented for Open MAGO Kit API/type reference. */
export interface DividerProps extends ComponentProps<"div"> {}

/** Divider — documented for Open MAGO Kit API/type reference. */
export function Divider(props: DividerProps) {
  const [local, rest] = splitProps(props, ["class", "classList"])

  return (
    <div
      {...rest}
      role="separator"
      aria-orientation="horizontal"
      data-component="divider-v2"
      classList={{
        ...local.classList,
        [local.class ?? ""]: !!local.class,
      }}
    />
  )
}
