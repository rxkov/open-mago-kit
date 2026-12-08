/**
 * @file packages/sdk/src/promise.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as PromiseSdk from "./promise"

import { OpenCode, type OpenCodeClient } from "@opencode/client"
import type { Plugin } from "@opencode/plugin"
import { Session } from "@opencode/schema/session"
import { Effect, Schema } from "effect"
import { EmbeddedHost } from "./internal/host"

/** InstanceConfiguration — documented for Open MAGO Kit API/type reference. */
export interface InstanceConfiguration {
  readonly plugins: ReadonlyArray<Plugin.Plugin>
}

/** InstanceOptions — documented for Open MAGO Kit API/type reference. */
export interface InstanceOptions {
  /** Select a sharing key within the Session's current Location. Must not initialize plugins. */
  readonly key: (session: typeof Session.Info.Encoded) => string
  /** Reconstruct configuration on a cache miss, including after a host restart. */
  readonly configure: (key: string) => InstanceConfiguration | Promise<InstanceConfiguration>
}

/** CreateOptions — documented for Open MAGO Kit API/type reference. */
export interface CreateOptions
  extends Omit<EmbeddedHost.CreateOptions, "plugins" | "workspaceProviders" | "instances"> {
  readonly plugins?: ReadonlyArray<Plugin.Plugin>
  readonly instances?: InstanceOptions
}

/** Interface — documented for Open MAGO Kit API/type reference. */
export type Interface = Omit<OpenCodeClient, "plugin"> & {
  readonly sessions: OpenCodeClient["session"]
  readonly events: OpenCodeClient["event"]
  readonly plugin: ((plugin: Plugin.Plugin) => Promise<void>) & OpenCodeClient["plugin"]
  readonly close: () => Promise<void>
  readonly [Symbol.asyncDispose]: () => Promise<void>
}

/** createWithHost — documented for Open MAGO Kit API/type reference. */
export async function createWithHost(
  options: CreateOptions = {},
  embed: EmbeddedHost.EmbedOptions = {},
): Promise<{ readonly sdk: Interface; readonly host: EmbeddedHost.Interface }> {
  const { plugins, instances, ...hostOptions } = options
  const host = await Effect.runPromise(
    EmbeddedHost.create(
      {
        ...hostOptions,
        plugins: await adaptPlugins(plugins),
        instances: instances
          ? {
              key: (session) => instances.key(Schema.encodeSync(Session.Info)(session)),
              configure: (key) =>
                Effect.gen(function* () {
                  const { PluginPromise } = yield* Effect.promise(() => import("@opencode/core/plugin/promise"))
                  const configuration = yield* Effect.tryPromise(async () => instances.configure(key))
                  return { plugins: configuration.plugins.map(PluginPromise.fromPromise) }
                }),
            }
          : undefined,
      },
      embed,
    ),
  )
  const client = OpenCode.make({ baseUrl: "http://opencode.local", fetch: host.fetch })
  const register = async (plugin: Plugin.Plugin) => {
    const { PluginPromise } = await import("@opencode/core/plugin/promise")
    return host.runtime.runPromise(host.plugins.register(PluginPromise.fromPromise(plugin)))
  }
  return {
    host,
    sdk: {
      ...client,
      sessions: client.session,
      events: client.event,
      plugin: Object.assign(register, client.plugin),
      close: host.close,
      [Symbol.asyncDispose]: host.close,
    },
  }
}

/** create — documented for Open MAGO Kit API/type reference. */
export async function create(options: CreateOptions = {}): Promise<Interface> {
  return (await createWithHost(options)).sdk
}

async function adaptPlugins(plugins: ReadonlyArray<Plugin.Plugin> | undefined) {
  if (!plugins?.length) return undefined
  const { PluginPromise } = await import("@opencode/core/plugin/promise")
  return plugins.map(PluginPromise.fromPromise)
}
