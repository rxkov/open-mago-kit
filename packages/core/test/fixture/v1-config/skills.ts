/**
 * @file packages/core/test/fixture/v1-config/skills.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as ConfigSkillsV1 from "./skills"

import { Schema } from "effect"

/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Schema.Struct({
  paths: Schema.optional(Schema.Array(Schema.String)).annotate({
    description: "Additional paths to skill folders",
  }),
  urls: Schema.optional(Schema.Array(Schema.String)).annotate({
    description: "URLs to fetch skills from (e.g., https://example.com/.well-known/skills/)",
  }),
})
/** Info — documented for Open MAGO Kit API/type reference. */
export type Info = Schema.Schema.Type<typeof Info>
