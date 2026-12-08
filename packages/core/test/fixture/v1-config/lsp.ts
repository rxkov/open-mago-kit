/**
 * @file packages/core/test/fixture/v1-config/lsp.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as ConfigLSPV1 from "./lsp"

import { Schema } from "effect"

/** Disabled — documented for Open MAGO Kit API/type reference. */
export const Disabled = Schema.Struct({
  disabled: Schema.Literal(true),
})

/** Entry — documented for Open MAGO Kit API/type reference. */
export const Entry = Schema.Union([
  Disabled,
  Schema.Struct({
    command: Schema.mutable(Schema.Array(Schema.String)),
    extensions: Schema.optional(Schema.mutable(Schema.Array(Schema.String))),
    disabled: Schema.optional(Schema.Boolean),
    env: Schema.optional(Schema.Record(Schema.String, Schema.String)),
    initialization: Schema.optional(Schema.Record(Schema.String, Schema.Unknown)),
  }),
])

// Keep this list aligned with the builtin servers in opencode's LSP runtime.
// Custom servers must declare extensions because the runtime cannot infer them.
/** builtinServerIds — documented for Open MAGO Kit API/type reference. */
export const builtinServerIds = [
  "deno",
  "typescript",
  "vue",
  "eslint",
  "oxlint",
  "biome",
  "gopls",
  "ruby-lsp",
  "ty",
  "pyright",
  "elixir-ls",
  "zls",
  "csharp",
  "razor",
  "fsharp",
  "sourcekit-lsp",
  "rust",
  "clangd",
  "svelte",
  "astro",
  "jdtls",
  "kotlin-ls",
  "yaml-ls",
  "lua-ls",
  "php intelephense",
  "prisma",
  "dart",
  "ocaml-lsp",
  "bash",
  "terraform",
  "texlab",
  "dockerfile",
  "gleam",
  "clojure-lsp",
  "nixd",
  "tinymist",
  "haskell-language-server",
  "julials",
]

/** requiresExtensionsForCustomServers — documented for Open MAGO Kit API/type reference. */
export const requiresExtensionsForCustomServers = Schema.makeFilter<
  boolean | Record<string, Schema.Schema.Type<typeof Entry>>
>((data) => {
  if (typeof data === "boolean") return undefined
  const ids = new Set(builtinServerIds)
  const ok = Object.entries(data).every(([id, config]) => {
    if ("disabled" in config && config.disabled) return true
    if (ids.has(id)) return true
    return "extensions" in config && Boolean(config.extensions)
  })
  return ok ? undefined : "For custom LSP servers, 'extensions' array is required."
})

/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Schema.Union([Schema.Boolean, Schema.Record(Schema.String, Entry)]).check(
  requiresExtensionsForCustomServers,
)

/** Info — documented for Open MAGO Kit API/type reference. */
export type Info = Schema.Schema.Type<typeof Info>
