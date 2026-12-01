import { For, Match, onCleanup, Switch } from "solid-js"
import { createStore } from "solid-js/store"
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
import styles from "./styles.css?inline"
import webSecStyles from "./websec.css?inline"
import { WebSecWorkbench, type WebSecRequest } from "./websec"
import { webSecDropRequest, webSecReplayRequest, webSecViewFromRecords } from "./websec-native"
import { OsintWorkbench } from "./osint/osint"
import osintStyles from "./osint/osint.css?inline"
import { osintModules } from "./osint/fixtures"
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
  const ui = ctx.ui
  const preferences = ctx.stores.toolPanePreferences
  const sessions = ctx.stores.toolPaneSessions
  const reload = ctx.use(ToolPaneIpc)
  const websec = ctx.use(WebSecIpc)
  const osint = ctx.use(OsintIpc)

  const [web, setWeb] = createStore<WebSecStore>({
    captureUrl: "",
  })

  const [osintNotes, setOsintNotes] = createStore<OsintContextNote[]>([])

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
    const live = websec()

    if (live.status !== "active") return { requests: [], findings: [], payloads: [] }

    return webSecViewFromRecords(live.value.state()?.records ?? [])
  }

  const osintView = () => {
    const live = osint()

    if (live.status !== "active") return { runs: [], findings: [] }

    return osintViewFromRecords(live.value.state()?.records ?? [])
  }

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

  const replayWebSec = (request: WebSecRequest) => {
    const input = webSecReplayRequest(request)

    if (!input) {
      showToast({ variant: "error", title: ctx.t("websec.replay.unavailable") })

      return
    }

    const live = websec()

    if (live.status !== "active") {
      showToast({ variant: "error", title: ctx.t("websec.replay.unavailable") })

      return
    }

    void live.value.replay(input, { signal: ctx.signal }).then(
      (decision) => setWeb("decision", decision.reason_code),
      websecFailed(ctx.t("websec.action.failed")),
    )
  }

  const dropWebSec = (request: WebSecRequest) => {
    const input = webSecDropRequest(request)

    if (!input) {
      showToast({ variant: "error", title: ctx.t("websec.replay.unavailable") })

      return
    }

    const live = websec()

    if (live.status !== "active") {
      showToast({ variant: "error", title: ctx.t("websec.replay.unavailable") })

      return
    }

    void Promise.resolve(live.value.drop(input, { signal: ctx.signal })).then(
      (decision) => setWeb("decision", decision.reason_code),
      websecFailed(ctx.t("websec.action.failed")),
    )
  }

  const captureWebSec = (url: string) => {
    const live = websec()

    if (live.status !== "active") {
      showToast({ variant: "error", title: ctx.t("websec.capture.failed") })

      return
    }

    void live.value.capture({ url }, { signal: ctx.signal }).then(
      (decision) => setWeb("captureDecision", decision.reason_code),
      websecFailed(ctx.t("websec.capture.failed")),
    )
  }

  const captureOsint = (moduleId: string, target: string) => {
    const live = osint()

    if (live.status !== "active") {
      showToast({ variant: "error", title: ctx.t("osint.run.start") })

      return
    }

    void live.value
      .capture({ target, target_type: "domain", module: moduleId || "osint_module", mode: "passive" }, { signal: ctx.signal })
      .then(
        () => undefined,
        websecFailed(ctx.t("osint.run.start")),
      )
  }

  const titles: Record<MagoPanelId, () => string> = {
    interfaces: () => ctx.t("panel.interfaces"),
    tools: () => ctx.t("panel.tools"),
    traffic: () => ctx.t("panel.traffic"),
    websec: () => ctx.t("panel.websec"),
    osint: () => ctx.t("panel.osint"),
    activity: () => ctx.t("panel.activity"),
  }

  const tabs = magoTabs((id) => titles[id]())

  const open = (id: MagoPanelId) => {
    const session = ctx.sessions.current()

    if (!session) return ctx.layout.settings(PRODUCT_ID)

    return ctx.layout.open(`${ctx.id}:${id}`, session, { tab: "select" })
  }

  ctx.add(Style, styles)
  ctx.add(Style, webSecStyles)
  ctx.add(Style, osintStyles)

  ctx.add(ToolPane, {
    id: "workbench",
    tool_kind: "generic",
    read_only: true,
  })

  ctx.add(Panel, {
    id: "workbench",
    region: "side",
    list: () => tabs,
    render: (props) => (
      <Switch>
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
            <ui.Button size="small" disabled={!paneView().reloadAvailable} onClick={requestReload}>
              {ctx.t("workbench.reload")}
            </ui.Button>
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
            onCaptureUrlChange={(url) => setWeb("captureUrl", url)}
            onCapture={captureWebSec}
            onForward={replayWebSec}
            onDrop={dropWebSec}
            onReplay={replayWebSec}
          />
        </Match>
        <Match when={props.tab.id === "osint"}>
          <OsintWorkbench
            t={(key, vars) => ctx.t(key, vars)}
            modules={osintModules}
            findings={osintView().findings}
            runs={osintView().runs}
            graph={{ nodes: [], edges: [] }}
            stats={{ modules: osintModules.length, findings: osintView().findings.length, activeRuns: osintView().runs.filter((r) => r.state === "running" || r.state === "queued").length, critical: osintView().findings.filter((f) => f.severity === "critical").length, coverage: 0 }}
            onRun={captureOsint}
            notes={osintNotes}
            selectedTarget="mago.team"
            scopeTarget="mago.team"
            scopeAuthorized={true}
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
    activity: () => ctx.t("command.activity"),
  }

  const discovery: Partial<Record<MagoPanelId, Pick<CommandDefinition, "bind" | "featured" | "suggested">>> = {
    websec: { bind: "mod+shift+w", featured: true, suggested: true },
    osint: { bind: "mod+shift+o", featured: true, suggested: true },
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
      id: "websec",
      get title() {
        return commands.websec()
      },
      opened: ctx.layout.state(key, session) !== "closed",
      icon: "shield",
      keybind: "websec",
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
      id: "osint",
      get title() {
        return commands.osint()
      },
      opened: ctx.layout.state(key, session) !== "closed",
      icon: "magnifying-glass",
      keybind: "osint",
      order: 31,
      run: () => open("osint"),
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
      <ui.SettingsLayout
        title={ctx.t("settings.title")}
        description={ctx.t("settings.description")}
      >
        <ui.SettingsSection title={ctx.t("workbench.title")}>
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
        </ui.SettingsSection>
      </ui.SettingsLayout>
    ),
  })
}

export default setup
