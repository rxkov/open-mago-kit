/**
 * @file packages/core/src/app.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as App from "./app.js"

import { Context, Layer } from "effect"
import { makeGlobalNode } from "@opencode/util/effect/app-node"

/** Info — documented for Open MAGO Kit API/type reference. */
export interface Info {
  readonly name: string
  readonly version: string
  readonly channel: string
}

/** Service — documented for Open MAGO Kit API/type reference. */
export class Service extends Context.Service<Service, Info>()("@opencode/App") {}

/** make — documented for Open MAGO Kit API/type reference. */
export function make(input: Partial<Info> = {}): Info {
  return {
    name: input.name ?? "opencode",
    version: input.version ?? "unknown",
    channel: input.channel ?? "unknown",
  }
}

/** useragent — documented for Open MAGO Kit API/type reference. */
export function useragent(app: Info) {
  return `opencode/${app.channel}/${app.version}/${app.name}`
}

/** layer — documented for Open MAGO Kit API/type reference. */
export const layer = (input?: Partial<Info>) => Layer.succeed(Service, make(input))

/** configured — documented for Open MAGO Kit API/type reference. */
export const configured = (input?: Partial<Info>) =>
  makeGlobalNode({ service: Service, layer: layer(input), deps: [] })

/** node — documented for Open MAGO Kit API/type reference. */
export const node = configured()
