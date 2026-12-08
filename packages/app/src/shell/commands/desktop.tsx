/**
 * @file packages/app/src/shell/commands/desktop.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { useLanguage } from "@/runtime/i18n/language"
import { usePlatform } from "@/runtime/platform/platform"
import { useCommand, type CommandOption } from "./command"

/** exportLogsCommand — documented for Open MAGO Kit API/type reference. */
export const exportLogsCommand = { id: "logs.export" }

/** DesktopCommands — documented for Open MAGO Kit API/type reference. */
export function DesktopCommands() {
  const command = useCommand()
  const language = useLanguage()
  const platform = usePlatform()

  command.register("desktop", () => {
    const commands: CommandOption[] = []

    if (platform.platform !== "desktop" || !platform.exportDebugLogs) return commands
    commands.push({
      ...exportLogsCommand,
      title: language.t("command.logs.export"),
      category: language.t("command.category.settings"),
      onSelect: () => void platform.exportDebugLogs?.(),
    })

    return commands
  })

  return null
}
