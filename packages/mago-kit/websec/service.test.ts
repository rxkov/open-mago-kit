/**
 * @file packages/mago-kit/websec/service.test.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { describe, expect, test } from "bun:test"
import { createWebSecService } from "./service"

describe("WebSecService", () => {
  test("replays recorded evidence without scope gating", async () => {
    const service = createWebSecService()

    service.record({
      id: "websec_out_of_scope",
      method: "GET",
      url: "https://example.invalid/api",
      occurred_at: "2026-11-30T00:00:00.000Z",
    })

    const decision = await service.replay({ id: "websec_out_of_scope" })

    expect(["ALLOWED", "ADAPTER_ERROR"]).toContain(decision.reason_code)
  })
})
