/**
 * @file packages/ui/src/components/dock-surface.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { type ComponentProps, splitProps } from "solid-js"

/** DockTrayProps — documented for Open MAGO Kit API/type reference. */
export interface DockTrayProps extends ComponentProps<"div"> {
  attach?: "none" | "top"
}

/** DockShell — documented for Open MAGO Kit API/type reference. */
export function DockShell(props: ComponentProps<"div">) {
  const [split, rest] = splitProps(props, ["children", "class", "classList"])

  return (
    <div
      {...rest}
      data-dock-surface="shell"
      classList={{
        ...split.classList,
        [split.class ?? ""]: !!split.class,
      }}
    >
      {split.children}
    </div>
  )
}

/** DockTray — documented for Open MAGO Kit API/type reference. */
export function DockTray(props: DockTrayProps) {
  const [split, rest] = splitProps(props, ["attach", "children", "class", "classList"])

  return (
    <div
      {...rest}
      data-dock-surface="tray"
      data-dock-attach={split.attach || "none"}
      classList={{
        ...split.classList,
        [split.class ?? ""]: !!split.class,
      }}
    >
      {split.children}
    </div>
  )
}
