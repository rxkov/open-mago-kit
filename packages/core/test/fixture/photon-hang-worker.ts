/**
 * @file packages/core/test/fixture/photon-hang-worker.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// Stands in for a photon worker that never finishes loading.
setInterval(() => {}, 1_000)
