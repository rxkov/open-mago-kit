/**
 * @file packages/simulation/test/fixture/websocket.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Effect } from "effect"

// For callers that must name a port before the process binds it (a layer that reports no URL), unlike the parity
// runner, which reads the endpoint the process prints. The window is the test's own, not a setup prompt's seconds.
/** availableEndpoint — documented for Open MAGO Kit API/type reference. */
export function availableEndpoint() {
  const server = Bun.serve({ hostname: "127.0.0.1", port: 0, fetch: () => new Response() })
  const endpoint = `ws://127.0.0.1:${server.port}`
  server.stop(true)
  return endpoint
}

/** connect — documented for Open MAGO Kit API/type reference. */
export function connect(endpoint: string) {
  return Effect.acquireRelease(
    Effect.callback<WebSocket, Error>((resume) => {
      const socket = new WebSocket(endpoint)
      const open = () => resume(Effect.succeed(socket))
      const error = () => resume(Effect.fail(new Error(`Failed to connect to ${endpoint}`)))
      socket.addEventListener("open", open, { once: true })
      socket.addEventListener("error", error, { once: true })
      return Effect.sync(() => {
        socket.removeEventListener("open", open)
        socket.removeEventListener("error", error)
        socket.close()
      })
    }),
    (socket) => Effect.sync(() => socket.close()),
  )
}
