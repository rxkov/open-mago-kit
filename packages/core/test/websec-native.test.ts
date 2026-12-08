/**
 * @file packages/core/test/websec-native.test.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { describe, expect } from "bun:test"
import { AppNodeBuilder } from "@opencode/core/effect/app-node-builder"
import { Permission } from "@opencode/core/permission"
import { Session } from "@opencode/core/session"
import { Tool } from "@opencode/core/tool"
import { WebSecTool } from "@opencode/core/tool/plugin/websec"
import type { Plugin } from "@opencode/plugin/effect"
import { Rpc } from "@opencode/schema/rpc"
import { Skill } from "@opencode/schema/skill"
import { Effect } from "effect"
import { testEffect } from "./lib/effect"
import { permissionLayer } from "./lib/permission"
import { executeTool, registerToolPlugin, toolIdentity, toolNodeReplacements } from "./lib/tool"

const sessionID = Session.ID.make("ses_websec_native_test")

describe("WebSecTool native discovery", () => {
  const assertions: Permission.AssertInput[] = []
  const permissions = permissionLayer({
    assert: (input) => Effect.sync(() => assertions.push(input)),
  })
  const it = testEffect(AppNodeBuilder.build(Tool.node, toolNodeReplacements(permissions)))

  it.effect("registers a skill and publishes redacted evidence after permission is granted", () =>
    Effect.gen(function* () {
      assertions.length = 0
      const emitted: Array<{ readonly name: string; readonly data: unknown }> = []
      const skills: Skill.Info[] = []
      const rpc = Object.assign(
        () => {
          throw new Error("unused rpc.client")
        },
        {
          register: <D extends Rpc.Definition>(_definition: D, _handlers: unknown) =>
            Effect.sync(() => ({
              dispose: Effect.void,
              events: {
                emit: (...args: Rpc.EventInput<D>) =>
                  Effect.sync(() => {
                    emitted.push({ name: args[0], data: args[1] })
                  }),
              },
            })),
        },
      ) satisfies Plugin.Context["rpc"]
      const skill = {
        list: () => Effect.die("unused skill.list"),
        transform: (transform) =>
          Effect.sync(() => {
            transform({
              list: () => skills,
              get: (id: string) => skills.find((item) => item.id === id),
              add: (info: Skill.Info) => skills.push(info),
              update: () => {},
              remove: () => {},
            })
            return { dispose: Effect.void }
          }),
        reload: () => Effect.die("unused skill.reload"),
      } satisfies Plugin.Context["skill"]

      yield* registerToolPlugin(WebSecTool.Plugin, { rpc, skill }).pipe(Effect.provide(permissions))
      const registry = yield* Tool.Service

      expect(skills.map((item) => item.id)).toContain(WebSecTool.skill.id)

      const input = {
        method: "POST" as const,
        url: "https://example.com/api?token=secret12345",
        status: 201,
        severity: "low" as const,
        finding_id: "F-01",
        title: "Token visível na query",
        request_id: "req-1",
        pane_id: "pane-1",
      }

      const result = yield* executeTool(registry, {
        sessionID,
        ...toolIdentity,
        call: { type: "tool-call" as const, id: "call-websec-native", name: WebSecTool.name, input },
      })

      expect(result.status).toBe("completed")
      expect(assertions).toHaveLength(1)
      expect(emitted).toHaveLength(1)
      expect(emitted[0]?.name).toBe("evidence")
      expect(emitted[0]?.data).toMatchObject({
        method: "POST",
        url: "https://example.com/api?token=%5BREDACTED%5D",
        status: 201,
        severity: "low",
        finding_id: "F-01",
        title: "Token visível na query",
        request_id: "req-1",
        pane_id: "pane-1",
      })
    }),
  )
})
