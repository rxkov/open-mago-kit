/**
 * @file packages/core/test/fixture/v1-config/attachment.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as ConfigAttachmentV1 from "./attachment"

import { Schema } from "effect"
import { PositiveInt } from "@opencode/core/schema"

/** Image — documented for Open MAGO Kit API/type reference. */
export const Image = Schema.Struct({
  auto_resize: Schema.optional(Schema.Boolean).annotate({
    description: "Resize images before sending them to the model when they exceed configured limits (default: true)",
  }),
  max_width: Schema.optional(PositiveInt).annotate({
    description: "Maximum image width before resizing or rejecting the attachment (default: 2000)",
  }),
  max_height: Schema.optional(PositiveInt).annotate({
    description: "Maximum image height before resizing or rejecting the attachment (default: 2000)",
  }),
  max_base64_bytes: Schema.optional(PositiveInt).annotate({
    description: "Maximum base64 payload bytes for an image attachment (default: 5242880)",
  }),
}).annotate({ identifier: "ImageAttachmentConfig" })
/** Image — documented for Open MAGO Kit API/type reference. */
export type Image = Schema.Schema.Type<typeof Image>

/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Schema.Struct({
  image: Schema.optional(Image).annotate({ description: "Image attachment configuration" }),
}).annotate({ identifier: "AttachmentConfig" })
/** Info — documented for Open MAGO Kit API/type reference. */
export type Info = Schema.Schema.Type<typeof Info>
