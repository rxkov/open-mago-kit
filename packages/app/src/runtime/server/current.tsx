/**
 * @file packages/app/src/runtime/server/current.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Show, type JSX, type ParentProps } from "solid-js"
import { createSimpleContext } from "@opencode/ui/context"
import { ServerConnection } from "./registry"
import { useGlobal, type ServerCtx } from "./runtime"

const context = createSimpleContext({
  name: "Server",
  init: (props: { conn: ServerConnection.Any; ctx: ServerCtx }) => {
    const conn = props.conn
    const key = ServerConnection.key(conn)

    const global = useGlobal()

    return {
      conn,
      key,
      get isLocal() {
        return props.ctx.isLocal
      },
      ctx: props.ctx,
      get health() {
        return global.servers.health[key]
      },
    }
  },
})

/** useServer — documented for Open MAGO Kit API/type reference. */
export const useServer = context.use

// Keyed by controller: while the server rejects our credentials the children unmount and `signedOut` shows instead,
// and they mount again with the controller its new credentials start.
/** ServerProvider — documented for Open MAGO Kit API/type reference. */
export function ServerProvider(props: ParentProps<{ conn: ServerConnection.Any; signedOut?: JSX.Element }>) {
  const global = useGlobal()
  const key = ServerConnection.key(props.conn)

  return (
    <Show
      when={global.serverCtx(key)}
      keyed
      fallback={<Show when={global.serverSignedOut(key)}>{props.signedOut}</Show>}
    >
      {(ctx) => (
        <context.provider conn={props.conn} ctx={ctx}>
          {props.children}
        </context.provider>
      )}
    </Show>
  )
}

/** useData — documented for Open MAGO Kit API/type reference. */
export const useData = () => {
  const server = useServer()

  return server.ctx.data
}
