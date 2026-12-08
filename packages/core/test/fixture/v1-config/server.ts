/**
 * @file packages/core/test/fixture/v1-config/server.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as ConfigServerV1 from "./server"

import { Schema } from "effect"
import { PositiveInt } from "@opencode/core/schema"

/** Server — documented for Open MAGO Kit API/type reference. */
export const Server = Schema.Struct({
  port: Schema.optional(PositiveInt).annotate({
    description: "Port to listen on",
  }),
  hostname: Schema.optional(Schema.String).annotate({ description: "Hostname to listen on" }),
  mdns: Schema.optional(Schema.Boolean).annotate({ description: "Enable mDNS service discovery" }),
  mdnsDomain: Schema.optional(Schema.String).annotate({
    description: "Custom domain name for mDNS service (default: opencode.local)",
  }),
  cors: Schema.optional(Schema.mutable(Schema.Array(Schema.String))).annotate({
    description: "Additional domains to allow for CORS",
  }),
}).annotate({ identifier: "ServerConfig" })
/** Server — documented for Open MAGO Kit API/type reference. */
export type Server = Schema.Schema.Type<typeof Server>
