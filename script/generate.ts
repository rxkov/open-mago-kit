#!/usr/bin/env bun
/**
 * @file script/generate.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */


import { $ } from "bun"

await $`bun run generate`.cwd("packages/protocol")

await $`bun run generate`.cwd("services/site")

await $`./script/format.ts`
