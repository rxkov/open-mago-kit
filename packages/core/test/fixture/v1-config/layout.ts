/**
 * @file packages/core/test/fixture/v1-config/layout.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as ConfigLayoutV1 from "./layout"

import { Schema } from "effect"

/** Layout — documented for Open MAGO Kit API/type reference. */
export const Layout = Schema.Literals(["auto", "stretch"]).annotate({ identifier: "LayoutConfig" })
/** Layout — documented for Open MAGO Kit API/type reference. */
export type Layout = Schema.Schema.Type<typeof Layout>
