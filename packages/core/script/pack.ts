#!/usr/bin/env bun
/**
 * @file packages/core/script/pack.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import path from "node:path"
import { pack } from "@opencode/script/pack"

await pack(path.resolve(import.meta.dir, ".."), { types: "./dist/types/" })
