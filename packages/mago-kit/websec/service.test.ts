import { describe, expect, test } from "bun:test"
import { createWebSecService } from "./service"

describe("WebSecService", () => {
  test("rechecks the recorded host before replaying evidence", async () => {
    const service = createWebSecService({ allowedHosts: ["allowed.example"] })

    service.record({
      id: "websec_out_of_scope",
      method: "GET",
      url: "https://outside.example/api",
      occurred_at: "2026-11-30T00:00:00.000Z",
    })

    const decision = await service.replay({ id: "websec_out_of_scope" })

    expect(decision.reason_code).toBe("SCOPE_DENIED")
  })
})
