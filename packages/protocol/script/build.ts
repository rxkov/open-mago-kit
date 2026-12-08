#!/usr/bin/env bun
/**
 * @file packages/protocol/script/build.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */


import { $ } from "bun"
import { fileURLToPath } from "node:url"

process.chdir(fileURLToPath(new URL("..", import.meta.url)))

await $`rm -rf dist`
await $`bun tsc -p tsconfig.build.json`
