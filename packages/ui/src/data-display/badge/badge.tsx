/**
 * @file packages/ui/src/data-display/badge/badge.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { type ComponentProps, splitProps } from "solid-js"
import "./badge.css"

/** BadgeProps — documented for Open MAGO Kit API/type reference. */
export interface BadgeProps extends ComponentProps<"span"> {
  appearance?: "standard" | "compact"
  variant?: "neutral" | "accent" | "subtle" | "danger"
}

/** Badge — documented for Open MAGO Kit API/type reference. */
export function Badge(props: BadgeProps) {
  const [split, rest] = splitProps(props, ["class", "classList", "children", "appearance", "variant"])

  return (
    <span
      {...rest}
      data-component="tag"
      data-appearance={split.appearance ?? "compact"}
      data-variant={split.variant ?? "neutral"}
      classList={{
        ...split.classList,
        [split.class ?? ""]: !!split.class,
      }}
    >
      {split.children}
    </span>
  )
}
