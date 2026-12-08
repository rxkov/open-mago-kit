#!/usr/bin/env bun
/**
 * @file script/format.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */


import { $ } from "bun"

await $`bun run prettier --ignore-unknown --write .`
