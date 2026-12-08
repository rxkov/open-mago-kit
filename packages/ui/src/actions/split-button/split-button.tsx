/**
 * @file packages/ui/src/actions/split-button/split-button.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { splitProps, type ComponentProps, type ParentProps } from "solid-js"
import "./split-button.css"

/** SplitButton — documented for Open MAGO Kit API/type reference. */
export function SplitButton(props: ParentProps<ComponentProps<"div">>) {
  const [split, rest] = splitProps(props, ["class", "classList", "children"])

  return (
    <div
      data-component="split-button-v2"
      classList={{
        ...split.classList,
        [split.class ?? ""]: !!split.class,
      }}
      {...rest}
    >
      {split.children}
    </div>
  )
}

/** SplitButtonAction — documented for Open MAGO Kit API/type reference. */
export function SplitButtonAction(props: ComponentProps<"button">) {
  const [split, rest] = splitProps(props, ["class", "classList"])

  return (
    <button
      type="button"
      data-component="split-button-v2-action"
      classList={{
        ...split.classList,
        [split.class ?? ""]: !!split.class,
      }}
      {...rest}
    />
  )
}

/** SplitButtonMenuTrigger — documented for Open MAGO Kit API/type reference. */
export function SplitButtonMenuTrigger(props: ComponentProps<"button">) {
  const [split, rest] = splitProps(props, ["class", "classList"])

  return (
    <button
      type="button"
      data-component="split-button-v2-menu-trigger"
      classList={{
        ...split.classList,
        [split.class ?? ""]: !!split.class,
      }}
      {...rest}
    />
  )
}
