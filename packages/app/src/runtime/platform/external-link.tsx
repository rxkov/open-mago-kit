/**
 * @file packages/app/src/runtime/platform/external-link.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { ComponentProps, splitProps } from "solid-js"

/** ExternalLinkProps — documented for Open MAGO Kit API/type reference. */
export interface ExternalLinkProps extends Omit<ComponentProps<"a">, "href"> {
  href: string
}

/** ExternalLink — documented for Open MAGO Kit API/type reference. */
export function ExternalLink(props: ExternalLinkProps) {
  const [local, rest] = splitProps(props, ["href", "children", "class", "target", "rel"])

  return (
    <a
      href={local.href}
      class={`text-text-strong underline ${local.class ?? ""}`}
      target={local.target ?? "_blank"}
      rel={local.rel ?? "noopener noreferrer"}
      {...rest}
    >
      {local.children}
    </a>
  )
}
