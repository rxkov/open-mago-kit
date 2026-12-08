/**
 * @file packages/ui/src/components/sticky-accordion-header.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Accordion } from "@opencode/ui/accordion"
import { ParentProps } from "solid-js"

/** StickyAccordionHeader — documented for Open MAGO Kit API/type reference. */
export function StickyAccordionHeader(
  props: ParentProps<{ class?: string; classList?: Record<string, boolean | undefined> }>,
) {
  return (
    <Accordion.Header
      data-component="sticky-accordion-header"
      classList={{
        ...props.classList,
        [props.class ?? ""]: !!props.class,
      }}
    >
      {props.children}
    </Accordion.Header>
  )
}
