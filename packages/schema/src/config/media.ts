/**
 * @file packages/schema/src/config/media.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as ConfigMedia from "./media.js"

import { Schema } from "effect"
import { optional, PositiveInt } from "../schema.js"

/** Image — documented for Open MAGO Kit API/type reference. */
export class Image extends Schema.Class<Image>("Config.Media.Image")({
  auto_resize: Schema.Boolean.pipe(optional),
  max_width: PositiveInt.pipe(optional),
  max_height: PositiveInt.pipe(optional),
  max_base64_bytes: PositiveInt.pipe(optional),
}) {}

/** Info — documented for Open MAGO Kit API/type reference. */
export class Info extends Schema.Class<Info>("Config.Media")({
  image: Image.pipe(optional),
}) {}
