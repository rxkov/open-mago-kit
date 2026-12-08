/**
 * @file packages/desktop/src/shared/ipc-rpc.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { RpcClient, RpcClientError } from "effect/rpc"
import { AppRpcs } from "./ipc-rpc/app"
import { EventRpcs } from "./ipc-rpc/events"
import { PluginRpcs } from "./ipc-rpc/plugins"
import { FileRpcs } from "./ipc-rpc/files"
import { MenuRpcs } from "./ipc-rpc/menu"
import { StorageRpcs } from "./ipc-rpc/storage"
import { WindowRpcs } from "./ipc-rpc/window"

/** export — documented for Open MAGO Kit API/type reference. */
export { AppRpcs } from "./ipc-rpc/app"

/** export — documented for Open MAGO Kit API/type reference. */
export { EventRpcs } from "./ipc-rpc/events"

/** export — documented for Open MAGO Kit API/type reference. */
export { PluginRpcs } from "./ipc-rpc/plugins"

/** export — documented for Open MAGO Kit API/type reference. */
export { FileRpcs } from "./ipc-rpc/files"

/** export — documented for Open MAGO Kit API/type reference. */
export { MenuRpcs } from "./ipc-rpc/menu"

/** export — documented for Open MAGO Kit API/type reference. */
export { StorageRpcs } from "./ipc-rpc/storage"

/** export — documented for Open MAGO Kit API/type reference. */
export { WindowRpcs } from "./ipc-rpc/window"

/** DesktopRpcs — documented for Open MAGO Kit API/type reference. */
export const DesktopRpcs = AppRpcs.merge(StorageRpcs, FileRpcs, WindowRpcs, MenuRpcs, EventRpcs, PluginRpcs)

/** DesktopRpcClient — documented for Open MAGO Kit API/type reference. */
export type DesktopRpcClient = RpcClient.FromGroup<typeof DesktopRpcs, RpcClientError.RpcClientError>
