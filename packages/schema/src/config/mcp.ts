/**
 * @file packages/schema/src/config/mcp.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as ConfigMCP from "./mcp.js"

import { Schema } from "effect"
import { Mcp } from "../mcp.js"
import { optional } from "../schema.js"

/** Timeout — documented for Open MAGO Kit API/type reference. */
export const Timeout = Mcp.TimeoutConfig
/** Timeout — documented for Open MAGO Kit API/type reference. */
export type Timeout = Mcp.TimeoutConfig
/** Local — documented for Open MAGO Kit API/type reference. */
export const Local = Mcp.LocalConfig
/** Local — documented for Open MAGO Kit API/type reference. */
export type Local = Mcp.LocalConfig
/** OAuth — documented for Open MAGO Kit API/type reference. */
export const OAuth = Mcp.OAuthConfig
/** OAuth — documented for Open MAGO Kit API/type reference. */
export type OAuth = Mcp.OAuthConfig
/** Remote — documented for Open MAGO Kit API/type reference. */
export const Remote = Mcp.RemoteConfig
/** Remote — documented for Open MAGO Kit API/type reference. */
export type Remote = Mcp.RemoteConfig
/** Server — documented for Open MAGO Kit API/type reference. */
export const Server = Mcp.ServerConfig
/** Protocol — documented for Open MAGO Kit API/type reference. */
export const Protocol = Mcp.Protocol
/** Protocol — documented for Open MAGO Kit API/type reference. */
export type Protocol = Mcp.Protocol

/** Info — documented for Open MAGO Kit API/type reference. */
export class Info extends Schema.Class<Info>("Config.MCP")({
  timeout: Timeout.pipe(optional),
  servers: Schema.Record(Schema.String, Server).pipe(optional),
}) {}
