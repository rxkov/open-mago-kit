/**
 * @file packages/schema/src/skill.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as Skill from "./skill.js"

import { Schema } from "effect"
import { optional } from "./schema.js"
import { AbsolutePath } from "./schema.js"
import { ephemeral, inventory } from "./event.js"

/** ID — documented for Open MAGO Kit API/type reference. */
export const ID = Schema.String.pipe(Schema.brand("Skill.ID"), Schema.annotate({ identifier: "Skill.ID" }))
/** ID — documented for Open MAGO Kit API/type reference. */
export type ID = typeof ID.Type

/** Name — documented for Open MAGO Kit API/type reference. */
export const Name = Schema.String.pipe(Schema.brand("Skill.Name"), Schema.annotate({ identifier: "Skill.Name" }))
/** Name — documented for Open MAGO Kit API/type reference. */
export type Name = typeof Name.Type

/** DirectorySource — documented for Open MAGO Kit API/type reference. */
export interface DirectorySource extends Schema.Schema.Type<typeof DirectorySource> {}
/** DirectorySource — documented for Open MAGO Kit API/type reference. */
export const DirectorySource = Schema.Struct({
  type: Schema.tag("directory"),
  path: AbsolutePath,
}).annotate({ identifier: "Skill.DirectorySource" })

/** UrlSource — documented for Open MAGO Kit API/type reference. */
export interface UrlSource extends Schema.Schema.Type<typeof UrlSource> {}
/** UrlSource — documented for Open MAGO Kit API/type reference. */
export const UrlSource = Schema.Struct({
  type: Schema.tag("url"),
  url: Schema.String,
}).annotate({ identifier: "Skill.UrlSource" })

/** Info — documented for Open MAGO Kit API/type reference. */
export interface Info extends Schema.Schema.Type<typeof Info> {}
/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Schema.Struct({
  id: ID,
  name: Name,
  description: Schema.String.pipe(optional),
  autoinvoke: Schema.Boolean.pipe(optional),
  path: AbsolutePath,
  content: Schema.String.annotate({
    description: "The SKILL.md body. Empty for a skill whose body loads on demand, such as an MCP skill.",
  }),
}).annotate({ identifier: "Skill.Info" })

const Updated = ephemeral({ type: "skill.updated", schema: {} })
/** Event — documented for Open MAGO Kit API/type reference. */
export const Event = { Updated, Definitions: inventory(Updated) }

/** EmbeddedSource — documented for Open MAGO Kit API/type reference. */
export interface EmbeddedSource extends Schema.Schema.Type<typeof EmbeddedSource> {}
/** EmbeddedSource — documented for Open MAGO Kit API/type reference. */
export const EmbeddedSource = Schema.Struct({
  type: Schema.tag("embedded"),
  skill: Schema.suspend(() => Info),
}).annotate({ identifier: "Skill.EmbeddedSource" })

/** Source — documented for Open MAGO Kit API/type reference. */
export type Source = DirectorySource | UrlSource | EmbeddedSource
/** Source — documented for Open MAGO Kit API/type reference. */
export const Source = Object.assign(
  Schema.Union([DirectorySource, UrlSource, EmbeddedSource]).pipe(
    Schema.toTaggedUnion("type"),
    Schema.annotate({ identifier: "Skill.Source" }),
  ),
  {
    equals: (a: Source, b: Source) => {
      if (a.type !== b.type) return false
      if (a.type === "directory" && b.type === "directory") return a.path === b.path
      if (a.type === "url" && b.type === "url") return a.url === b.url
      if (a.type === "embedded" && b.type === "embedded") return a.skill.id === b.skill.id
      return false
    },
    key: (source: Source) =>
      source.type === "directory"
        ? `directory:${source.path}`
        : source.type === "url"
          ? `url:${source.url}`
          : `embedded:${source.skill.id}`,
  },
)
