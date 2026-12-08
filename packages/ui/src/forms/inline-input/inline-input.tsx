/**
 * @file packages/ui/src/forms/inline-input/inline-input.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { ComponentProps } from "solid-js"
import { splitProps } from "solid-js"

/** InlineInputProps — documented for Open MAGO Kit API/type reference. */
export type InlineInputProps = ComponentProps<"input"> & {
  width?: string
}

/** InlineInput — documented for Open MAGO Kit API/type reference. */
export function InlineInput(props: InlineInputProps) {
  const [local, others] = splitProps(props, ["class", "width", "style"])

  const style = () => {
    if (!local.style) return { width: local.width }

    if (typeof local.style === "string") {
      if (!local.width) return local.style

      return `${local.style};width:${local.width}`
    }

    if (!local.width) return local.style

    return { ...local.style, width: local.width }
  }

  return <input data-component="inline-input" class={local.class} style={style()} {...others} />
}
