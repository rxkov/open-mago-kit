/**
 * @file packages/desktop/src/shared/ipc-rpc/storage.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Schema } from "effect"
import { Rpc, RpcGroup } from "effect/rpc"
import { Transferable } from "effect/workers"

/** StorageItems — documented for Open MAGO Kit API/type reference. */
export const StorageItems = Rpc.make("StorageItems", {
  payload: { name: Schema.String },
  success: Schema.Struct({ items: Schema.Record(Schema.String, Schema.String), revision: Schema.Number }),
})

/** StorageUpdate — documented for Open MAGO Kit API/type reference. */
export const StorageUpdate = Rpc.make("StorageUpdate", {
  payload: {
    name: Schema.String,
    insert: Schema.Record(Schema.String, Schema.String),
    remove: Schema.Array(Schema.String),
  },
  success: Schema.Number,
})

/** StorageClear — documented for Open MAGO Kit API/type reference. */
export const StorageClear = Rpc.make("StorageClear", { payload: { name: Schema.String } })

/** DraftsGet — documented for Open MAGO Kit API/type reference. */
export const DraftsGet = Rpc.make("DraftsGet", {
  payload: { key: Schema.String },
  success: Schema.NullOr(Schema.String),
})

/** DraftsSet — documented for Open MAGO Kit API/type reference. */
export const DraftsSet = Rpc.make("DraftsSet", {
  payload: { key: Schema.String, value: Schema.String, strict: Schema.Boolean },
  success: Schema.Array(Schema.String),
})

/** DraftsDelete — documented for Open MAGO Kit API/type reference. */
export const DraftsDelete = Rpc.make("DraftsDelete", { payload: { key: Schema.String } })

/** DraftsPutBlob — documented for Open MAGO Kit API/type reference. */
export const DraftsPutBlob = Rpc.make("DraftsPutBlob", {
  payload: { data: Transferable.Uint8Array },
  success: Schema.String,
})

/** DraftsGetBlob — documented for Open MAGO Kit API/type reference. */
export const DraftsGetBlob = Rpc.make("DraftsGetBlob", {
  payload: { id: Schema.String },
  success: Schema.NullOr(Transferable.Uint8Array),
})

/** StorageRpcs — documented for Open MAGO Kit API/type reference. */
export const StorageRpcs = RpcGroup.make(
  StorageItems,
  StorageUpdate,
  StorageClear,
  DraftsGet,
  DraftsSet,
  DraftsDelete,
  DraftsPutBlob,
  DraftsGetBlob,
)
