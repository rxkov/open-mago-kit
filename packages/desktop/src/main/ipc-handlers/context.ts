/**
 * @file packages/desktop/src/main/ipc-handlers/context.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { IpcPortHandoff } from "../ipc-transport"

/** RpcContext — documented for Open MAGO Kit API/type reference. */
export type RpcContext = { readonly client: { readonly id: number } }

/** sender — documented for Open MAGO Kit API/type reference. */
export function sender(handoff: IpcPortHandoff["Service"], context: RpcContext) {
  const contents = handoff.sender(context.client.id)

  if (!contents || contents.isDestroyed()) throw new Error("Renderer connection not found")

  return contents
}
