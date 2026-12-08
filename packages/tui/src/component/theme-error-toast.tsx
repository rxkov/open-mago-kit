/**
 * @file packages/tui/src/component/theme-error-toast.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { onCleanup } from "solid-js"
import { useThemes } from "../context/theme"
import { useToast } from "../ui/toast"

/** ThemeErrorToast — documented for Open MAGO Kit API/type reference. */
export function ThemeErrorToast() {
  const themes = useThemes()
  const toast = useToast()

  onCleanup(
    themes.onError(({ name, error }) =>
      toast.show({
        variant: "error",
        title: `Failed to load theme: ${name}`,
        message: error.message,
      }),
    ),
  )

  return null
}
