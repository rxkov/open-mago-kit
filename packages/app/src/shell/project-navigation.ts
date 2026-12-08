/**
 * @file packages/app/src/shell/project-navigation.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { createMediaQuery } from "@solid-primitives/media"
import { usePlatform } from "@/runtime/platform/platform"
import { useSettings } from "@/settings/model"

/** useProjectNavigation — documented for Open MAGO Kit API/type reference. */
export function useProjectNavigation() {
  const platform = usePlatform()

  if (platform.platform !== "desktop") return () => false

  const settings = useSettings()

  const mobile = createMediaQuery("(max-width: 767px)")

  return () => {
    // The navigation prototype keeps Home in the sidebar.
    if (mobile() || settings.appearance.tabLayout() !== "vertical" || settings.appearance.navigationPrototype())
      return false

    return settings.general.sidebarOrganize() === "customize"
  }
}
