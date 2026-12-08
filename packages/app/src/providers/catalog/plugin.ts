/**
 * @file packages/app/src/providers/catalog/plugin.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { PluginInfo } from "@opencode/client"

/** pluginLabel — documented for Open MAGO Kit API/type reference. */
export function pluginLabel(plugin: PluginInfo) {
  if (plugin.id) return plugin.id

  if (plugin.source.type === "package") return plugin.source.target

  if (plugin.source.type === "local") return plugin.source.path

  return plugin.source.type
}

/** pluginLabels — documented for Open MAGO Kit API/type reference. */
export function pluginLabels(plugins: readonly PluginInfo[]) {
  return plugins.flatMap((plugin) => (plugin.source.type === "builtin" ? [] : [pluginLabel(plugin)]))
}
