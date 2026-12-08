/**
 * @file packages/core/test/tool-websec.test.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { describe, expect, test } from "bun:test"
import { Effect, Schema } from "effect"
import { AppNodeBuilder } from "@opencode/core/effect/app-node-builder"
import { Permission } from "@opencode/core/permission"
import { Session } from "@opencode/core/session"
import { Tool } from "@opencode/core/tool"
import { WebSecTool } from "@opencode/core/tool/plugin/websec"
import type { Plugin } from "@opencode/plugin/effect"
import { testEffect } from "./lib/effect"
import { permissionLayer } from "./lib/permission"
import { executeTool, registerToolPlugin, toolDefinitions, toolIdentity, toolNodeReplacements } from "./lib/tool"

const sessionID = Session.ID.make("ses_websec_test")
const assertions: Permission.AssertInput[] = []
const permissions = permissionLayer({
  assert: (input) => Effect.sync(() => assertions.push(input)),
})
const it = testEffect(AppNodeBuilder.build(Tool.node, toolNodeReplacements(permissions)))
const rpc = Object.assign(
  () => {
    throw new Error("unused rpc.client")
  },
  {
    register: () =>
      Effect.sync(() => ({
        dispose: Effect.void,
        events: { emit: () => Effect.void },
      })),
  },
) satisfies Plugin.Context["rpc"]
const skill = {
  list: () => Effect.die("unused skill.list"),
  transform: () => Effect.sync(() => ({ dispose: Effect.void })),
  reload: () => Effect.die("unused skill.reload"),
} satisfies Plugin.Context["skill"]

describe("WebSecTool helpers", () => {
  test("decodes valid methods, HTTP URLs, and optional evidence fields", () => {
    const decode = Schema.decodeUnknownSync(WebSecTool.Input)

    expect(decode({ method: "GET", url: "https://example.com" })).toEqual({
      method: "GET",
      url: "https://example.com",
    })
    expect(
      decode({
        method: "DELETE",
        url: "http://localhost:8080/api?q=1",
        status: 0,
        severity: "critical",
        request_id: "req-1",
        pane_id: "pane-1",
      }),
    ).toEqual({
      method: "DELETE",
      url: "http://localhost:8080/api?q=1",
      status: 0,
      severity: "critical",
      request_id: "req-1",
      pane_id: "pane-1",
    })
  })

  test("rejects invalid methods, non-HTTP URLs, and out-of-range fields", () => {
    const decode = Schema.decodeUnknownSync(WebSecTool.Input)

    for (const input of [
      { method: "TRACE", url: "https://example.com" },
      { method: "GET", url: "file:///etc/passwd" },
      { method: "GET", url: "not a url" },
      { method: "GET", url: "https://example.com", status: 600 },
      { method: "GET", url: "https://example.com", severity: "urgent" },
    ]) {
      expect(() => decode(input)).toThrow()
    }
  })

  test("renders concise model content with and without optional fields", () => {
    expect(WebSecTool.toModelContent({ method: "GET", url: "https://example.com/api" })).toBe(
      "GET https://example.com/api",
    )
    expect(WebSecTool.toModelContent({ method: "HEAD", url: "https://example.com/api", status: 0 })).toBe(
      "HEAD https://example.com/api 0",
    )
    expect(WebSecTool.toModelContent({ method: "DELETE", url: "https://example.com/api", severity: "critical" })).toBe(
      "DELETE https://example.com/api critical",
    )
    expect(
      WebSecTool.toModelContent({ method: "POST", url: "https://example.com/api", status: 401, severity: "high" }),
    ).toBe("POST https://example.com/api 401 high")
  })

  test("redacts credential-like query values before content reaches the model", () => {
    expect(
      WebSecTool.toModelContent({
        method: "GET",
        url: "https://example.com/api?token=abc123&q=visible",
      }),
    ).toBe("GET https://example.com/api?token=%5BREDACTED%5D&q=visible")
  })
})

describe("WebSecTool registration", () => {
  it.effect("records evidence behind a site-scoped permission on the native tool list", () =>
    Effect.gen(function* () {
      assertions.length = 0
      yield* registerToolPlugin(WebSecTool.Plugin, { rpc, skill }).pipe(Effect.provide(permissions))
      const registry = yield* Tool.Service
      const input = { method: "POST" as const, url: "https://example.com/api", status: 201, severity: "low" as const }

      expect((yield* toolDefinitions(registry)).map((tool) => tool.name)).toContain(WebSecTool.name)
      expect(
        yield* executeTool(registry, {
          sessionID,
          ...toolIdentity,
          call: { type: "tool-call" as const, id: "call-websec", name: WebSecTool.name, input },
        }),
      ).toEqual({
        status: "completed",
        output: input,
        content: [{ type: "text", text: "POST https://example.com/api 201 low" }],
        metadata: { websec: input, source: "mago-kit" },
      })
      expect(assertions).toMatchObject([
        {
          sessionID,
          action: WebSecTool.name,
          resources: [input.url],
          save: ["https://example.com", "https://example.com/*"],
          metadata: input,
          agent: toolIdentity.agent,
          source: { type: "tool", messageID: toolIdentity.messageID, id: "call-websec" },
        },
      ])
    }),
  )
})
