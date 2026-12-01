import {
  createToolPaneCaptureClient,
  type ToolPaneCaptureRequest,
} from "@open-mago-kit/mago-kit/tool-pane/capture"
import { createSidecarToolPaneEventsClient } from "@open-mago-kit/mago-kit/tool-pane/events-client"
import { createToolPaneReplayClient, type ToolPaneReplayRequest } from "@open-mago-kit/mago-kit/tool-pane/replay"
import { createSidecarCaptureGate } from "@open-mago-kit/mago-kit/tool-pane/sidecar-capture-gate"
import { createSidecarToolPaneReplayGate } from "@open-mago-kit/mago-kit/tool-pane/sidecar-replay-gate"
import type {
  WebSecCaptureRequest,
  WebSecDecision,
  WebSecDropRequest,
  WebSecRecordRequest,
  WebSecReplayRequest,
} from "@open-mago-kit/mago-kit/websec/contract"
import { createWebSecService } from "@open-mago-kit/mago-kit/websec/service"
import type {
  OsintCaptureRequest,
  OsintDecision,
  OsintDropRequest,
  OsintRecordRequest,
} from "@open-mago-kit/mago-kit/osint/contract"
import { createOsintService } from "@open-mago-kit/mago-kit/osint/service"
import { Plugin } from "@opencode/plugin/gui"
import { OsintIpc, ToolPaneIpc, WebSecIpc } from "./contract"

type Caller = {
  readonly window: number
  readonly signal: AbortSignal
}

type WebSecChangedHolder = {
  changed?: (window?: number) => void
}

export function createMainIpc() {
  const gate = createSidecarToolPaneReplayGate()
  const replayClient = createToolPaneReplayClient(gate)
  const captureClient = createToolPaneCaptureClient(createSidecarCaptureGate())
  const eventsClient = createSidecarToolPaneEventsClient()
  let events: readonly unknown[] = []

  return {
    state: () => ({ events }),
    reload: async (
      inputOrCaller: void | { readonly signal?: AbortSignal },
      caller?: { readonly signal: AbortSignal },
    ) => {
      const activeCaller = caller ?? inputOrCaller

      if (!activeCaller) return

      events = await eventsClient.reload(activeCaller.signal)
    },
    capture: async (input: ToolPaneCaptureRequest, caller: { readonly signal: AbortSignal }) => {
      const decision = await captureClient.capture(input, caller)

      events = await eventsClient.reload(caller.signal)

      return decision
    },
    replay: (input: ToolPaneReplayRequest, caller: { readonly signal: AbortSignal }) => replayClient.replay(input, caller),
  }
}

export function createWebSecMainIpc(
  service = createWebSecService(),
  changed: (window?: number) => void = () => {},
) {
  const publish = (window: number) => changed(window)

  return {
    state: () => ({ records: service.list() }),
    reload: async (_input: void, caller: Caller) => {
      publish(caller.window)
    },
    capture: async (input: WebSecCaptureRequest, caller: Caller): Promise<WebSecDecision> => {
      const decision = await service.capture(input, { signal: caller.signal })

      publish(caller.window)

      return decision
    },
    replay: async (input: WebSecReplayRequest, caller: Caller): Promise<WebSecDecision> => {
      const decision = await service.replay(input, { signal: caller.signal })

      publish(caller.window)

      return decision
    },
    drop: (input: WebSecDropRequest, caller: Caller): WebSecDecision => {
      const decision = service.drop(input)

      publish(caller.window)

      return decision
    },
    record: (input: WebSecRecordRequest, caller: Caller): WebSecDecision => {
      const decision = service.record(input)

      publish(caller.window)

      return decision
    },
  }
}

type OsintChangedHolder = {
  changed?: (window?: number) => void
}

export function createOsintMainIpc(
  service = createOsintService(),
  changed: (window?: number) => void = () => {},
) {
  const publish = (window: number) => changed(window)

  return {
    state: () => ({ records: service.list() }),
    reload: async (_input: void, caller: Caller) => {
      publish(caller.window)
    },
    capture: (input: OsintCaptureRequest, caller: Caller): OsintDecision => {
      const decision = service.capture(input)
      publish(caller.window)

      return decision
    },
    drop: (input: OsintDropRequest, caller: Caller): OsintDecision => {
      const decision = service.drop(input)
      publish(caller.window)

      return decision
    },
    record: (input: OsintRecordRequest, caller: Caller): OsintDecision => {
      const decision = service.record(input)
      publish(caller.window)

      return decision
    },
  }
}

const setup: Plugin.MainSetup = (ctx) => {
  ctx.provide(ToolPaneIpc, createMainIpc())

  const holder: WebSecChangedHolder = {}

  const provider = ctx.provide(
    WebSecIpc,
    createWebSecMainIpc(createWebSecService(), (window) => holder.changed?.(window)),
  )

  holder.changed = (window) => provider.changed(window)

  const osintHolder: OsintChangedHolder = {}

  const osintProvider = ctx.provide(
    OsintIpc,
    createOsintMainIpc(createOsintService(), (window) => osintHolder.changed?.(window)),
  )

  osintHolder.changed = (window) => osintProvider.changed(window)
}

export default setup
