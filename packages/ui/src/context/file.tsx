/**
 * @file packages/ui/src/context/file.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { ValidComponent } from "solid-js"
import { createSimpleContext } from "./helper"

const ctx = createSimpleContext<ValidComponent, { component: ValidComponent }>({
  name: "FileComponent",
  init: (props) => props.component,
})

/** FileComponentProvider — documented for Open MAGO Kit API/type reference. */
export const FileComponentProvider = ctx.provider

/** useFileComponent — documented for Open MAGO Kit API/type reference. */
export const useFileComponent = ctx.use
