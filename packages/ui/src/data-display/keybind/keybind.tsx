/**
 * @file packages/ui/src/data-display/keybind/keybind.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { type ComponentProps, For, splitProps } from "solid-js"
import "./keybind.css"

/** KeybindProps — documented for Open MAGO Kit API/type reference. */
export interface KeybindProps extends ComponentProps<"div"> {
  keys: string[]
  variant?: "neutral" | "ghost" | "outline"
}

/** Keybind — documented for Open MAGO Kit API/type reference. */
export function Keybind(props: KeybindProps) {
  const [local, rest] = splitProps(props, ["keys", "variant", "class", "classList"])

  return (
    <div
      {...rest}
      data-component="keybind-v2"
      data-variant={local.variant || "neutral"}
      classList={{
        ...local.classList,
        [local.class ?? ""]: !!local.class,
      }}
    >
      <For each={local.keys}>
        {(key) => (
          <div data-slot="keybind-v2-key">
            <span data-slot="keybind-v2-label">{key}</span>
          </div>
        )}
      </For>
    </div>
  )
}
