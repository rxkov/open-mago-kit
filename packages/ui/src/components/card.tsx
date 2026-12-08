/**
 * @file packages/ui/src/components/card.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { type ComponentProps, Show, splitProps } from "solid-js"
import { Icon, type IconProps } from "@opencode/ui/icon"

type Variant = "normal" | "error" | "warning" | "success" | "info"

/** CardProps — documented for Open MAGO Kit API/type reference. */
export interface CardProps extends ComponentProps<"div"> {
  variant?: Variant
}

/** CardTitleProps — documented for Open MAGO Kit API/type reference. */
export interface CardTitleProps extends ComponentProps<"div"> {
  variant?: Variant

  /**
   * Optional title icon.
   *
   * - `undefined`: picks a default icon based on `variant` (error/warning/success/info)
   * - `false`/`null`: disables the icon
   * - `Icon` name: forces a specific icon
   */
  icon?: IconProps["name"] | false | null
}

function pick(variant: Variant) {
  if (variant === "error") return "circle-ban-sign" as const

  if (variant === "warning") return "warning" as const

  if (variant === "success") return "circle-check" as const

  if (variant === "info") return "help" as const

  return
}

function mix(style: ComponentProps<"div">["style"], value?: string) {
  if (!value) return style

  if (!style) return { "--card-accent": value }

  // oxlint-disable-next-line anti-slop/no-runtime-typeof -- Solid's typed style prop is either a CSS string or an object
  if (typeof style === "string") return `${style};--card-accent:${value};`

  return { ...style, "--card-accent": value }
}

/** Card — documented for Open MAGO Kit API/type reference. */
export function Card(props: CardProps) {
  const [split, rest] = splitProps(props, ["variant", "style", "class", "classList"])
  const variant = () => split.variant ?? "normal"

  const accent = () => {
    const v = variant()

    if (v === "error") return "var(--v2-state-fg-danger)"

    if (v === "warning") return "var(--v2-state-fg-warning)"

    if (v === "success") return "var(--v2-state-fg-success)"

    if (v === "info") return "var(--v2-state-fg-info)"

    return
  }

  return (
    <div
      {...rest}
      data-component="card"
      data-variant={variant()}
      style={mix(split.style, accent())}
      classList={{
        ...split.classList,
        [split.class ?? ""]: !!split.class,
      }}
    >
      {props.children}
    </div>
  )
}

/** CardTitle — documented for Open MAGO Kit API/type reference. */
export function CardTitle(props: CardTitleProps) {
  const [split, rest] = splitProps(props, ["variant", "icon", "class", "classList", "children"])
  const show = () => split.icon !== false && split.icon !== null

  const name = () => {
    if (split.icon === false || split.icon === null) return

    if (split.icon) return split.icon

    return pick(split.variant ?? "normal")
  }

  const placeholder = () => !name()

  return (
    <div
      {...rest}
      data-slot="card-title"
      classList={{
        ...split.classList,
        [split.class ?? ""]: !!split.class,
      }}
    >
      <Show when={show()}>
        <span data-slot="card-title-icon" data-placeholder={placeholder() || undefined}>
          <Icon name={name() ?? "minus"} />
        </span>
      </Show>
      {split.children}
    </div>
  )
}

/** CardDescription — documented for Open MAGO Kit API/type reference. */
export function CardDescription(props: ComponentProps<"div">) {
  const [split, rest] = splitProps(props, ["class", "classList", "children"])

  return (
    <div
      {...rest}
      data-slot="card-description"
      classList={{
        ...split.classList,
        [split.class ?? ""]: !!split.class,
      }}
    >
      {split.children}
    </div>
  )
}

/** CardActions — documented for Open MAGO Kit API/type reference. */
export function CardActions(props: ComponentProps<"div">) {
  const [split, rest] = splitProps(props, ["class", "classList", "children"])

  return (
    <div
      {...rest}
      data-slot="card-actions"
      classList={{
        ...split.classList,
        [split.class ?? ""]: !!split.class,
      }}
    >
      {split.children}
    </div>
  )
}
