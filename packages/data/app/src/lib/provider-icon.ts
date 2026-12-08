/**
 * @file packages/data/app/src/lib/provider-icon.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { iconNames, type IconName } from "@opencode/ui/icons/provider"

// Lab ids and display names map to @opencode/ui provider icon ids. ProviderIcon falls back to the generic
// "synthetic" icon for ids without one.
/** providerIconId — documented for Open MAGO Kit API/type reference. */
export function providerIconId(lab: string) {
  const id = lab.toLowerCase().replace(/[^a-z0-9]+/g, "")
  return aliases[id] ?? id
}

/** hasProviderIcon — documented for Open MAGO Kit API/type reference. */
export function hasProviderIcon(lab: string) {
  return iconNames.includes(providerIconId(lab) as IconName)
}

const aliases: Record<string, string> = {
  moonshot: "moonshotai",
  qwen: "alibaba",
  zhipu: "zhipuai",
}
