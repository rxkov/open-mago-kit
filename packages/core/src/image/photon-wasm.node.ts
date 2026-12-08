/**
 * @file packages/core/src/image/photon-wasm.node.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { createRequire } from "node:module"

export default process.env.OPENCODE_PHOTON_WASM_PATH ??
  createRequire(import.meta.url).resolve("@silvia-odwyer/photon-node/photon_rs_bg.wasm")
