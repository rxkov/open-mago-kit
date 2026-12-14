/**
 * @file packages/gui-plugins/src/open-mago-kit/renderer.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { For, Match, onCleanup, Switch } from "solid-js"
import { createStore, reconcile } from "solid-js/store"
import { Button } from "@opencode/ui/button"
import { showToast } from "@opencode/ui/toast"
import {
  createKeyed,
  Command,
  MenuItem,
  Panel,
  SettingsPage,
  Style,
  type Command as CommandDefinition,
  type MenuItem as MenuItemDefinition,
  type Plugin,
} from "@opencode/plugin/gui"
import { WebSec } from "@opencode/schema/websec"
import { Osint } from "@opencode/schema/osint"
import { Loop } from "@opencode/schema/loop"
import styles from "./styles.css?inline"
import webSecStyles from "./websec.css?inline"
import loopStyles from "./loop/loop.css?inline"
import { WebSecWorkbench, type WebSecRequest } from "./websec"
import { webSecDropRequest, webSecReplayRequest, webSecViewFromRecords } from "./websec-native"
import { OsintWorkbench } from "./osint/osint"
import { LoopBoard } from "./loop/board"
import osintStyles from "./osint/osint.css?inline"
import { osintModules as osintFixtureModules } from "./osint/fixtures"
import type { OsintContextNote } from "./osint/types"
import { osintViewFromRecords } from "./osint-native"
import { magoPanelIds, magoTabs, type MagoPanelId } from "./panels"
import {
  magoCliCommands,
  magoCockpitKeys,
  magoSurfaceSlugs,
  magoToolIds,
} from "./interfaces"
import { PRODUCT_ID } from "./identity"
import { MAGO_ADAPTER_ID, MAGO_SCHEMA_VERSION, MAGO_STABLE_IDS, OsintIpc, ToolPane, ToolPaneIpc, WebSecIpc } from "./contract"
import {
  toolPaneEventsFromInput,
  toolPanePanelView,
  type ToolPaneArtifactRef,
  type ToolPaneLogLine,
} from "./tool-pane"
import type definition from "./index"

type WebSecStore = {
  captureUrl: string
  captureDecision?: string
  decision?: string
  requests: WebSecRequest[]
  running: boolean
  host: string
  port: number
  intercept: boolean
  pending: number
}

function Rows(props: { items: readonly string[]; badge: string }) {
  return (
    <div data-component="open-mago-kit-list">
      <For each={props.items}>
        {(item) => (
          <div data-component="open-mago-kit-row">
            <span>{item}</span>
            <span data-component="open-mago-kit-badge">{props.badge}</span>
          </div>
        )}
      </For>
    </div>
  )
}

function ToolPaneLogs(props: { lines: readonly ToolPaneLogLine[]; redacted: string }) {
  return (
    <div data-component="open-mago-kit-list">
      <For each={props.lines}>
        {(line) => (
          <div data-component="open-mago-kit-row">
            <span>
              {props.redacted} {line.level} {line.source} {line.message}
            </span>
            <span data-component="open-mago-kit-badge">{line.secret_scan}</span>
          </div>
        )}
      </For>
    </div>
  )
}

function ToolPaneArtifacts(props: { artifacts: readonly ToolPaneArtifactRef[]; bound: string }) {
  return (
    <div data-component="open-mago-kit-list">
      <For each={props.artifacts}>
        {(artifact) => (
          <div data-component="open-mago-kit-row">
            <span>
              {artifact.artifact_id} {artifact.relative_path} {artifact.sha256} {artifact.byte_count}
            </span>
            <span data-component="open-mago-kit-badge">{props.bound}</span>
          </div>
        )}
      </For>
    </div>
  )
}

const setup: Plugin.Setup<typeof definition> = (ctx) => {
  const preferences = ctx.stores.toolPanePreferences
  const sessions = ctx.stores.toolPaneSessions
  const reload = ctx.use(ToolPaneIpc)
  const websec = ctx.use(WebSecIpc)
  const osint = ctx.use(OsintIpc)

  const [web, setWeb] = createStore<WebSecStore>({
    captureUrl: "https://example.com",
    requests: [],
    running: false,
    host: "127.0.0.1",
    port: 8877,
    intercept: false,
    pending: 0,
  })

  const [loopBoard, setLoopBoard] = createStore<Loop.BoardState>(Loop.emptyBoard())

  const loopClient = () => {
    const refs = ctx.servers.list().map((id) => ctx.servers.get(id))

    return (refs.find((server) => server?.builtin || server?.local) ?? refs[0])?.client
  }

  const loopFailed = (cause: unknown) =>
    showToast({
      variant: "error",
      title: ctx.t("loop.action.failed"),
      description: cause instanceof Error ? cause.message : String(cause),
    })

  let loopRequest = 0

  const requestLoop = (call: (client: NonNullable<ReturnType<typeof loopClient>>) => Promise<Loop.BoardState>) => {
    const client = loopClient()

    if (!client) {
      showToast({ variant: "error", title: ctx.t("loop.action.failed"), description: ctx.t("loop.unavailable") })

      return
    }

    // Replies can resolve out of order; only the newest request may write the store.
    const request = ++loopRequest

    void call(client).then((board) => {
      if (request === loopRequest) setLoopBoard(reconcile(board))
    }, loopFailed)
  }

  const addLoopTask = (input: Loop.AddInput) =>
    requestLoop((client) => client.rpc(Loop.Definition).add(input, { signal: ctx.signal }))

  const moveLoopTask = (id: string, to: Loop.Column) =>
    requestLoop((client) => client.rpc(Loop.Definition).move({ id, to }, { signal: ctx.signal }))

  const removeLoopTask = (id: string) =>
    requestLoop((client) => client.rpc(Loop.Definition).remove({ id }, { signal: ctx.signal }))

  const startLoop = () => requestLoop((client) => client.rpc(Loop.Definition).start({}, { signal: ctx.signal }))

  const pauseLoop = () => requestLoop((client) => client.rpc(Loop.Definition).pause({}, { signal: ctx.signal }))

  const stepLoop = () => requestLoop((client) => client.rpc(Loop.Definition).step({}, { signal: ctx.signal }))

  const [osintNotes, setOsintNotes] = createStore<OsintContextNote[]>([])
  const [osintTarget, setOsintTarget] = createStore({ value: "example.com" })
  const [tick, setTick] = createStore({ n: 0 })
  const [osintMods, setOsintMods] = createStore<{ items: any[] }>({ items: osintFixtureModules as any[] })
  const timer = setInterval(() => {
    setTick("n", (n) => n + 1)
    const live = websec()
    if (live.status === "active") {
      const st = (live.value as any).state?.()
      if (st?.status) {
        setWeb("running", !!st.status.running)
        setWeb("host", st.status.host ?? web.host)
        setWeb("port", st.status.port ?? web.port)
        setWeb("intercept", !!st.status.intercept)
        setWeb("pending", st.status.pending ?? 0)
      }
    }
  }, 1500)
  onCleanup(() => clearInterval(timer))

  const paneView = () => {
    const live = reload()

    return toolPanePanelView({
      enabled: preferences.value.enabled,
      reloadStatus: live.status,
      events: live.status === "active" ? toolPaneEventsFromInput(live.value.state()?.events ?? []) : [],
    })
  }

  const requestReload = () => {
    const live = reload()

    if (live.status !== "active") return

    void live.value.reload({ signal: ctx.signal }).catch((cause: unknown) =>
      showToast({
        variant: "error",
        title: ctx.t("workbench.reload.failed"),
        description: cause instanceof Error ? cause.message : String(cause),
      }),
    )
  }

  const websecView = () => {
    tick.n
    const live = websec()
    if (live.status !== "active") return { requests: [], findings: [], payloads: [] }
    const st = live.value.state?.()
    if (st?.status) {
      setWeb("running", !!st.status.running)
      setWeb("host", st.status.host ?? web.host)
      setWeb("port", st.status.port ?? web.port)
      setWeb("intercept", !!st.status.intercept)
      setWeb("pending", st.status.pending ?? 0)
    }
    return webSecViewFromRecords(st?.records ?? [])
  }

  const osintView = () => {
    tick.n
    const live = osint()
    if (live.status !== "active") return { runs: [], findings: [] }
    return osintViewFromRecords(live.value.state()?.records ?? [])
  }

  const loadOsintModules = () => {
    const live = osint()
    if (live.status !== "active") return
    void (live.value as any).modules(undefined, { signal: ctx.signal }).then((res: any) => {
      const mods = (res?.modules ?? []).map((m: any) => ({
        id: m.id,
        name: m.name || m.id,
        description: m.description || m.id,
        category: "domain",
        inputTypes: ["domain"],
        mode: "passive",
        risk: "low",
        tags: [],
        source: "mago-kit-ui",
        status: "ready",
      }))
      if (mods.length) setOsintMods("items", mods)
    }).catch(() => undefined)
  }
  loadOsintModules()

  const websecFailed = (title: string) => (cause: unknown) =>
    showToast({
      variant: "error",
      title,
      description: cause instanceof Error ? cause.message : String(cause),
    })

  createKeyed(
    () => ctx.servers.list().map((id) => ({ id, client: ctx.servers.get(id)?.client })),
    (servers) => {
      for (const server of servers) {
        if (!server.client) continue

        const offWeb = server.client
          .rpc(WebSec.Definition)
          .events.on("evidence", (event) => {
            const live = websec()

            if (live.status !== "active") return

            void live.value.record(event.data, { signal: ctx.signal }).catch(websecFailed(ctx.t("websec.action.failed")))
          })

        const offOsint = server.client
          .rpc(Osint.Definition)
          .events.on("evidence", (event) => {
            const live = osint()

            if (live.status !== "active") return

            void live.value.record(event.data, { signal: ctx.signal }).catch(websecFailed(ctx.t("websec.action.failed")))
          })

        onCleanup(() => {
          offWeb()
          offOsint()
        })
      }
    },
    {
      equals: (previous, next) =>
        previous.length === next.length &&
        previous.every((server, index) => server.id === next[index]?.id && server.client === next[index]?.client),
    },
  )

  createKeyed(
    () => ctx.servers.list().map((id) => ({ id, client: ctx.servers.get(id)?.client })),
    (servers) => {
      for (const server of servers) {
        if (!server.client) continue
        const client = server.client

        void client
          .rpc(Loop.Definition)
          .state({}, { signal: ctx.signal })
          .then((board) => setLoopBoard(reconcile(board)))
          .catch(() => undefined)

        const off = client
          .rpc(Loop.Definition)
          .events.on("changed", (event) => setLoopBoard(reconcile(event.data)))

        onCleanup(off)
      }
    },
    {
      equals: (previous, next) =>
        previous.length === next.length &&
        previous.every((server, index) => server.id === next[index]?.id && server.client === next[index]?.client),
    },
  )

  const replayWebSec = (request: WebSecRequest) => {
    const input = webSecReplayRequest(request)
    const live = websec()
    if (!input) return
    if (live.status !== "active") { showToast({ variant: "error", title: ctx.t("websec.action.failed"), description: "WebSec IPC unavailable" }); return }
    void live.value.replay(input, { signal: ctx.signal }).then(
      (decision) => setWeb("decision", decision.reason_code),
      websecFailed(ctx.t("websec.action.failed")),
    )
  }

  const forwardWebSec = (request: WebSecRequest) => {
    const input = webSecDropRequest(request)
    const live = websec()
    if (!input) return
    if (live.status !== "active") { showToast({ variant: "error", title: ctx.t("websec.action.failed"), description: "WebSec IPC unavailable" }); return }
    void (live.value as any).forward(input, { signal: ctx.signal }).then(
      (decision: any) => setWeb("decision", decision.reason_code),
      websecFailed(ctx.t("websec.action.failed")),
    )
  }

  const dropWebSec = (request: WebSecRequest) => {
    const input = webSecDropRequest(request)
    const live = websec()
    if (!input) return
    if (live.status !== "active") { showToast({ variant: "error", title: ctx.t("websec.action.failed"), description: "WebSec IPC unavailable" }); return }
    void Promise.resolve(live.value.drop(input, { signal: ctx.signal })).then(
      (decision) => setWeb("decision", decision.reason_code),
      websecFailed(ctx.t("websec.action.failed")),
    )
  }

  const captureWebSec = (url: string) => {
    const value = url.trim()
    if (!value) return
    const live = websec()
    if (live.status !== "active") { showToast({ variant: "error", title: ctx.t("websec.capture.failed"), description: "WebSec IPC unavailable" }); return }
    void live.value.capture({ url: value }, { signal: ctx.signal }).then(
      (decision) => {
        setWeb("captureDecision", decision.reason_code)
        if (decision.allowed) setWeb("captureUrl", "")
      },
      websecFailed(ctx.t("websec.capture.failed")),
    )
  }

  const sendWebSec = (input: { method: string; url: string; headers: string[]; body: string }) => {
    const live = websec()
    if (live.status !== "active") { showToast({ variant: "error", title: "WebSec unavailable" }); return }
    void (live.value as any).send(input, { signal: ctx.signal }).then(
      (decision: any) => setWeb("decision", `${decision.reason_code}:${decision.status}`),
      websecFailed("WebSec send failed"),
    )
  }

  const startWebSec = () => {
    const live = websec()
    if (live.status !== "active") { showToast({ variant: "error", title: "WebSec unavailable" }); return }
    void (live.value as any).start({ port: web.port, host: web.host, intercept: web.intercept }, { signal: ctx.signal }).then((s: any) => {
      setWeb("running", !!s.running); setWeb("host", s.host ?? web.host); setWeb("port", s.port ?? web.port); setWeb("intercept", !!s.intercept); setWeb("pending", s.pending ?? 0)
    }, websecFailed("WebSec start failed"))
  }
  const stopWebSec = () => {
    const live = websec()
    if (live.status !== "active") { showToast({ variant: "error", title: "WebSec unavailable" }); return }
    void (live.value as any).stop(undefined, { signal: ctx.signal }).then((s: any) => {
      setWeb("running", !!s.running); setWeb("pending", s.pending ?? 0)
    }, websecFailed("WebSec stop failed"))
  }
  const toggleIntercept = () => {
    const live = websec()
    if (live.status !== "active") { showToast({ variant: "error", title: "WebSec unavailable" }); return }
    const next = !web.intercept
    void (live.value as any).setIntercept({ intercept: next }, { signal: ctx.signal }).then((s: any) => {
      setWeb("intercept", !!s.intercept); setWeb("pending", s.pending ?? 0)
    }, websecFailed("WebSec intercept failed"))
  }

  const captureOsint = (moduleId: string, target: string, args: string[] = []) => {
    const live = osint()
    if (live.status !== "active") { showToast({ variant: "error", title: "OSINT unavailable" }); return }
    void live.value
      .capture({ target, target_type: "domain", module: moduleId || "whois_osint", mode: "passive", args }, { signal: ctx.signal })
      .then(() => showToast({ variant: "success", title: `OSINT started: ${moduleId}` }), websecFailed("OSINT run failed"))
  }

  const titles: Record<MagoPanelId, () => string> = {
    interfaces: () => ctx.t("panel.interfaces"),
    tools: () => ctx.t("panel.tools"),
    traffic: () => ctx.t("panel.traffic"),
    websec: () => ctx.t("panel.websec"),
    osint: () => ctx.t("panel.osint"),
    loop: () => ctx.t("panel.loop"),
    activity: () => ctx.t("panel.activity"),
  }

  const tabs = magoTabs((id) => titles[id]())

  const open = (id: MagoPanelId) => {
    const session = ctx.sessions.current()

    if (!session) return ctx.layout.settings(PRODUCT_ID)

    ctx.layout.open(`${ctx.id}:${id}`, session, ctx.layout.narrow() ? undefined : { tab: "select" })
    if (!ctx.layout.side.opened(session)) ctx.layout.side.toggle(session)
  }

  ctx.add(Style, styles)
  ctx.add(Style, webSecStyles)
  ctx.add(Style, osintStyles)
  ctx.add(Style, loopStyles)

  ctx.add(ToolPane, {
    id: "workbench",
    tool_kind: "generic",
    read_only: true,
  })

  ctx.add(Panel, {
    id: "workbench",
    region: "side",
    mobile: {
      get title() {
        return ctx.t("panel.tools")
      },
      order: 25,
      kind: "drawer",
      icon: "console",
    },
    list: () => tabs,
    render: (props) => (
      <Switch fallback={
        <section data-component="open-mago-kit-panel">
          <h2 data-component="open-mago-kit-title">{ctx.t("workbench.title")}</h2>
          <p data-component="open-mago-kit-copy">{ctx.t("workbench.description")}</p>
          <p data-component="open-mago-kit-status">{ctx.t("workbench.status", { status: paneView().status })}</p>
          <Rows
            items={[ctx.t("workbench.item.recon"), ctx.t("workbench.item.protocol"), ctx.t("workbench.item.binary"), ctx.t("workbench.item.report")]}
            badge={ctx.t("status.bound")}
          />
        </section>
      }>
        <Match when={props.tab.id === "interfaces"}>
          <section data-component="open-mago-kit-panel">
            <h2 data-component="open-mago-kit-title">{ctx.t("interfaces.title")}</h2>
            <p data-component="open-mago-kit-copy">{ctx.t("interfaces.description")}</p>
            <p>
              {ctx.t("interfaces.contract", {
                adapter: MAGO_ADAPTER_ID,
                stableId: MAGO_STABLE_IDS.interfaces,
                version: String(MAGO_SCHEMA_VERSION),
              })}
            </p>
            <h3>{ctx.t("interfaces.surfaces")}</h3>
            <Rows items={magoSurfaceSlugs} badge={ctx.t("status.sidecar")} />
            <h3>{ctx.t("interfaces.commands")}</h3>
            <Rows items={magoCliCommands} badge={ctx.t("status.sidecar")} />
            <h3>{ctx.t("interfaces.bindings")}</h3>
            <Rows items={magoCockpitKeys} badge={ctx.t("status.sidecar")} />
            <h3>{ctx.t("interfaces.tools")}</h3>
            <Rows items={magoToolIds} badge={ctx.t("status.sidecar")} />
          </section>
        </Match>
        <Match when={props.tab.id === "tools"}>
          <section data-component="open-mago-kit-panel">
            <h2 data-component="open-mago-kit-title">{ctx.t("workbench.title")}</h2>
            <p data-component="open-mago-kit-copy">{ctx.t("workbench.description")}</p>
            <p data-component="open-mago-kit-status">
              {ctx.t("workbench.status", { status: paneView().status })}
            </p>
            <p data-component="open-mago-kit-session-count">
              {ctx.t("workbench.session.count", {
                count: String(sessions(props.session).value?.paneIds.length ?? 0),
              })}
            </p>
            <Button size="small" disabled={!paneView().reloadAvailable} onClick={requestReload}>
              {ctx.t("workbench.reload")}
            </Button>
            <Rows
              items={[
                ctx.t("workbench.item.recon"),
                ctx.t("workbench.item.protocol"),
                ctx.t("workbench.item.binary"),
                ctx.t("workbench.item.report"),
              ]}
              badge={ctx.t("status.bound")}
            />
            <h3>{ctx.t("workbench.logs")}</h3>
            <ToolPaneLogs lines={paneView().logs} redacted={ctx.t("status.redacted")} />
            <h3>{ctx.t("workbench.artifacts")}</h3>
            <ToolPaneArtifacts artifacts={paneView().artifacts} bound={ctx.t("status.bound")} />
          </section>
        </Match>
        <Match when={props.tab.id === "traffic"}>
          <section data-component="open-mago-kit-panel">
            <h2 data-component="open-mago-kit-title">{ctx.t("traffic.title")}</h2>
            <p data-component="open-mago-kit-copy">{ctx.t("traffic.description")}</p>
            <Rows
              items={[ctx.t("traffic.item.queue"), ctx.t("traffic.item.replay"), ctx.t("traffic.item.redaction")]}
              badge={ctx.t("status.redacted")}
            />
          </section>
        </Match>
        <Match when={props.tab.id === "websec"}>
          <WebSecWorkbench
            t={(key, vars) => ctx.t(key, vars)}
            requests={websecView().requests}
            findings={websecView().findings}
            payloads={websecView().payloads}
            decision={web.decision}
            captureUrl={web.captureUrl}
            captureDecision={web.captureDecision}
            proxyRunning={web.running}
            proxyHost={web.host}
            proxyPort={web.port}
            intercept={web.intercept}
            pending={web.pending}
            onCaptureUrlChange={(url) => setWeb("captureUrl", url)}
            onCapture={captureWebSec}
            onForward={forwardWebSec}
            onDrop={dropWebSec}
            onReplay={replayWebSec}
            onSend={sendWebSec}
            onRunTool={(module, target) => captureOsint(module, target, [])}
            onStartProxy={startWebSec}
            onStopProxy={stopWebSec}
            onToggleIntercept={toggleIntercept}
          />
        </Match>
        <Match when={props.tab.id === "osint"}>
          <OsintWorkbench
            t={(key, vars) => ctx.t(key, vars)}
            modules={osintMods.items as any}
            findings={osintView().findings}
            runs={osintView().runs}
            graph={{ nodes: [], edges: [] }}
            stats={{ modules: osintMods.items.length, findings: osintView().findings.length, activeRuns: osintView().runs.filter((r) => r.state === "running" || r.state === "queued").length, critical: osintView().findings.filter((f) => f.severity === "critical").length, coverage: 0 }}
            profile={{ target: osintTarget.value, targetType: "domain", summary: "Real runs only. Runs execute local mago-kit-ui modules.", signals: [] }}
            onRun={(moduleId, target, args) => captureOsint(moduleId, target || osintTarget.value, args ?? [])}
            notes={osintNotes}
            selectedTarget={osintTarget.value}
            onTargetChange={(v: string) => setOsintTarget("value", v)}
            onAddContext={(note) => {

              const item = { id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, ...note, createdAt: new Date().toISOString() }

              setOsintNotes(osintNotes.length, item)

              const current = ctx.screen.current()

              if (current) {
                current.composer.attach({
                  type: "note",
                  origin: ctx.id,
                  commentID: item.id,
                  label: item.title,
                  title: item.title,
                  subtitle: item.source,
                  icon: "magnifying-glass",
                  subject: `[OSINT ${item.source}] ${item.title}\n${item.body}`,
                  comment: "",
                })
                showToast({ variant: "success", title: ctx.t("osint.context.attached") })
              }
            }}
          />
        </Match>
        <Match when={props.tab.id === "loop"}>
          <LoopBoard
            t={(key, vars) => ctx.t(key, vars)}
            state={loopBoard}
            onAdd={addLoopTask}
            onMove={moveLoopTask}
            onRemove={removeLoopTask}
            onStart={startLoop}
            onPause={pauseLoop}
            onStep={stepLoop}
          />
        </Match>
        <Match when={props.tab.id === "activity"}>
          <section data-component="open-mago-kit-panel">
            <h2 data-component="open-mago-kit-title">{ctx.t("activity.title")}</h2>
            <p data-component="open-mago-kit-copy">{ctx.t("activity.description")}</p>
            <Rows
              items={[ctx.t("activity.item.agents"), ctx.t("activity.item.tools"), ctx.t("activity.item.approvals")]}
              badge={ctx.t("status.telemetry")}
            />
          </section>
        </Match>
      </Switch>
    ),
    focus: (input) => {
      if (input.restored) return

      void sessions(input.session).update((draft) => {
        if (!draft.paneIds.includes("workbench")) draft.paneIds.push("workbench")
      })
    },
  })

  const commands: Record<MagoPanelId, () => string> = {
    interfaces: () => ctx.t("command.interfaces"),
    tools: () => ctx.t("command.tools"),
    traffic: () => ctx.t("command.traffic"),
    websec: () => ctx.t("command.websec"),
    osint: () => ctx.t("command.osint"),
    loop: () => ctx.t("command.loop"),
    activity: () => ctx.t("command.activity"),
  }

  const discovery: Partial<Record<MagoPanelId, Pick<CommandDefinition, "bind" | "featured" | "suggested">>> = {
    websec: { bind: "mod+shift+w", featured: true, suggested: true },
    osint: { bind: "mod+shift+o", featured: true, suggested: true },
    loop: { bind: "mod+shift+k", featured: true, suggested: true },
  }

  for (const id of magoPanelIds) {
    ctx.add(Command, (): CommandDefinition => ({
      id,
      get title() {
        return commands[id]()
      },
      get group() {
        return ctx.t("command.group")
      },
      section: "navigation",
      run: () => open(id),
      ...discovery[id],
    }))
  }

  ctx.add(MenuItem, (): MenuItemDefinition | undefined => {
    const session = ctx.sessions.current()

    if (!session) return undefined

    const key = `${ctx.id}:websec`

    return {
      menu: "session.panel",
      id: "mago-websec",
      get title() {
        return ctx.t("panel.websec")
      },
      opened: ctx.layout.state(key, session) !== "closed",
      icon: "shield",
      keybind: `${ctx.id}.websec`,
      order: 30,
      run: () => open("websec"),
    }
  })

  ctx.add(MenuItem, (): MenuItemDefinition | undefined => {
    const session = ctx.sessions.current()

    if (!session) return undefined

    const key = `${ctx.id}:osint`

    return {
      menu: "session.panel",
      id: "mago-osint",
      get title() {
        return ctx.t("panel.osint")
      },
      opened: ctx.layout.state(key, session) !== "closed",
      icon: "magnifying-glass",
      keybind: `${ctx.id}.osint`,
      order: 31,
      run: () => open("osint"),
    }
  })

  ctx.add(MenuItem, (): MenuItemDefinition | undefined => {
    const session = ctx.sessions.current()

    if (!session) return undefined

    const key = `${ctx.id}:loop`

    return {
      menu: "session.panel",
      id: "mago-loop",
      get title() {
        return ctx.t("panel.loop")
      },
      opened: ctx.layout.state(key, session) !== "closed",
      icon: "checklist",
      keybind: `${ctx.id}.loop`,
      order: 32,
      run: () => open("loop"),
    }
  })

  ctx.add(SettingsPage, {
    id: PRODUCT_ID,
    get title() {
      return ctx.t("settings.title")
    },
    get entries() {
      return [
        {
          id: PRODUCT_ID,
          title: ctx.t("settings.title"),
          description: ctx.t("settings.description"),
          keywords: "open mago kit phosphor tools traffic personas activity",
        },
      ]
    },
    render: () => (
      <ctx.ui.SettingsLayout
        title={ctx.t("settings.title")}
        description={ctx.t("settings.description")}
      >
        <ctx.ui.SettingsSection title={ctx.t("workbench.title")}>
          <div data-component="open-mago-kit-settings">
            <Rows
              items={[
                ctx.t("workbench.item.recon"),
                ctx.t("workbench.item.protocol"),
                ctx.t("workbench.item.binary"),
                ctx.t("workbench.item.report"),
              ]}
              badge={ctx.t("status.bound")}
            />
          </div>
        </ctx.ui.SettingsSection>
      </ctx.ui.SettingsLayout>
    ),
  })
}

export default setup
