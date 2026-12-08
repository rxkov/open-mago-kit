/**
 * @file packages/ui/src/forms/textarea/textarea.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { type ComponentProps, splitProps } from "solid-js"
import "./textarea.css"

/** TextareaProps — documented for Open MAGO Kit API/type reference. */
export interface TextareaProps extends ComponentProps<"textarea"> {
  /** Error styling for the field and value text. */
  invalid?: boolean
  surface?: "base" | "layer-1"
}

/** Textarea — documented for Open MAGO Kit API/type reference. */
export function Textarea(props: TextareaProps) {
  const [local, textareaProps] = splitProps(props, ["class", "classList", "invalid", "disabled", "rows", "surface"])

  return (
    <div
      data-component="textarea-v2"
      data-surface={local.surface ?? "base"}
      data-disabled={local.disabled ? "" : undefined}
      data-invalid={local.invalid ? "" : undefined}
      classList={{
        ...local.classList,
        [local.class ?? ""]: !!local.class,
      }}
    >
      <textarea
        {...textareaProps}
        rows={local.rows ?? 3}
        disabled={local.disabled}
        aria-invalid={local.invalid ? true : undefined}
        data-slot="textarea-v2-textarea"
      />
    </div>
  )
}
