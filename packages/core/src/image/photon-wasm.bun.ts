/**
 * @file packages/core/src/image/photon-wasm.bun.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// @ts-ignore Bun embeds static file imports when compiling the CLI.
import photonWasm from "@silvia-odwyer/photon-node/photon_rs_bg.wasm" with { type: "file" }

export default photonWasm
