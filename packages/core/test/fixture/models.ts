/**
 * @file packages/core/test/fixture/models.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { ModelsDev } from "@opencode/core/models-dev"

// Core is env-free, so the default ModelsDev node refreshes from models.dev
// unless the graph says otherwise. Real-Location fixtures opt out here; the
// test harness refuses any request that slips past.
/** offlineModels — documented for Open MAGO Kit API/type reference. */
export const offlineModels = ModelsDev.node.replace(ModelsDev.configured({ fetch: false }))
