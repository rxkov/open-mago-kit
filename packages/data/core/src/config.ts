/**
 * @file packages/data/core/src/config.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Config, ConfigProvider, Effect, Layer, Schema } from "effect"
import * as Context from "effect/Context"
import { Resource } from "./resource"

/** AppConfigValue — documented for Open MAGO Kit API/type reference. */
export class AppConfigValue extends Schema.Class<AppConfigValue>("AppConfigValue")({
  stage: Schema.NonEmptyString,
  publicUrl: Schema.NonEmptyString,
}) {}

const decodeAppConfigValue = Schema.decodeUnknownSync(AppConfigValue)

// Read the linked stage lazily, so importing this module in a Worker does not
// touch bindings at module scope.
const config = Config.all({
  publicUrl: Config.String("PUBLIC_URL").pipe(Config.withDefault("http://localhost:3000")),
}).pipe(Config.map((value) => decodeAppConfigValue({ ...value, stage: Resource.App.stage })))

/** AppConfig — documented for Open MAGO Kit API/type reference. */
export class AppConfig extends Context.Service<AppConfig, AppConfigValue>()("@opencode/data/AppConfig") {
  static readonly config = config
  static readonly layer: Layer.Layer<AppConfig, never, never> = Layer.effect(
    AppConfig,
    config.parse(ConfigProvider.fromEnv()).pipe(Effect.orDie),
  )
}
