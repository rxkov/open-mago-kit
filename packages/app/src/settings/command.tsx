/**
 * @file packages/app/src/settings/command.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { useCommand } from "@/shell/commands/command"
import { useLanguage } from "@/runtime/i18n/language"
import { useSettingsSurface } from "./surface"
import type { SettingsRootTab } from "./surface"

/** settingsOpenCommand — documented for Open MAGO Kit API/type reference. */
export const settingsOpenCommand = { id: "settings.open", keybind: "mod+comma" }

/** useSettingsDialog — documented for Open MAGO Kit API/type reference. */
export function useSettingsDialog(defaultValue?: SettingsRootTab) {
  const settings = useSettingsSurface()

  return () => settings.open(defaultValue)
}

/** useSettingsCommand — documented for Open MAGO Kit API/type reference. */
export function useSettingsCommand() {
  const command = useCommand()
  const language = useLanguage()
  const show = useSettingsDialog()

  command.register("settings", () => [
    {
      ...settingsOpenCommand,
      title: language.t("command.settings.open"),
      category: language.t("command.category.settings"),
      onSelect: show,
    },
  ])

  return show
}
