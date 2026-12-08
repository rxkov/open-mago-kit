/**
 * @file packages/cli/src/config/schema.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Config } from "@opencode/tui/config"
import { Schema } from "effect"

/** SchemaURL — documented for Open MAGO Kit API/type reference. */
export const SchemaURL = "https://opencode.ai/v2/cli.json"

/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Schema.Struct({
  $schema: Schema.optional(Schema.String).annotate({ description: "JSON Schema for CLI configuration" }),
  ...Config.Info.fields,
})
/** Info — documented for Open MAGO Kit API/type reference. */
export type Info = Schema.Schema.Type<typeof Info>

/** normalizeLegacyTabs — documented for Open MAGO Kit API/type reference. */
export function normalizeLegacyTabs(info: Info | undefined) {
  if (info?.tabs?.enabled === undefined) return info
  const tabs = { ...info.tabs }
  tabs.mode ??= tabs.enabled ? "on" : "off"
  delete tabs.enabled
  return { ...info, tabs }
}
