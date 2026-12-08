/**
 * @file packages/ui/src/components/logo.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { type ComponentProps } from "solid-js"

/** Mark — documented for Open MAGO Kit API/type reference. */
export const Mark = (props: { class?: string }) => {
  return (
    <svg
      data-component="logo-mark"
      classList={{ [props.class ?? ""]: !!props.class }}
      viewBox="0 0 16 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path data-slot="logo-logo-mark-shadow" d="M4 16V6L8 12L12 6V16Z" fill="var(--icon-weak-base)" />
      <path data-slot="logo-logo-mark-o" d="M2 18V2H6L8 8L10 2H14V18H11V10L9 15H7L5 10V18H2Z" fill="var(--v2-text-text-accent)" />
    </svg>
  )
}

/** Splash — documented for Open MAGO Kit API/type reference. */
export const Splash = (props: Pick<ComponentProps<"svg">, "ref" | "class">) => {
  return (
    <svg
      ref={props.ref}
      data-component="logo-splash"
      classList={{ [props.class ?? ""]: !!props.class }}
      viewBox="0 0 80 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M20 80V20H40L50 50L60 20H80V80H70V45L60 75H50L40 45V80H20Z" fill="var(--v2-text-text-accent)" />
      <path d="M10 90V10H45L55 40L65 10H80V90H68V50L58 80H52L42 50V90H10Z" fill="var(--icon-strong-base)" />
    </svg>
  )
}

/** Logo — documented for Open MAGO Kit API/type reference. */
export const Logo = (props: { class?: string }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 234 42"
      fill="none"
      classList={{ [props.class ?? ""]: !!props.class }}
    >
      <text
        x="0"
        y="32"
        fill="var(--v2-text-text-accent)"
        font-family="var(--font-family-mono)"
        font-size="30"
        letter-spacing="3"
      >
        MAGO KIT
      </text>
    </svg>
  )
}
