import { For, Match, Switch } from "solid-js"
import { Command, Panel, SettingsPage, Style, type Command as CommandDefinition, type Plugin } from "@opencode/plugin/gui"
import styles from "./styles.css?inline"
import { magoPanelIds, magoTabs, type MagoPanelId } from "./panels"
import {
  magoCliCommands,
  magoCockpitKeys,
  magoSurfaceSlugs,
  magoToolIds,
} from "./interfaces"
import { PRODUCT_ID } from "./identity"
import { MAGO_ADAPTER_ID, MAGO_SCHEMA_VERSION, MAGO_STABLE_IDS, ToolPane } from "./contract"
import type definition from "./index"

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

const setup: Plugin.Setup<typeof definition> = (ctx) => {
  const ui = ctx.ui

  const titles: Record<MagoPanelId, () => string> = {
    interfaces: () => ctx.t("panel.interfaces"),
    tools: () => ctx.t("panel.tools"),
    traffic: () => ctx.t("panel.traffic"),
    activity: () => ctx.t("panel.activity"),
  }

  const tabs = magoTabs((id) => titles[id]())

  const open = (id: MagoPanelId) => {
    const session = ctx.sessions.current()

    if (!session) return ctx.layout.settings(PRODUCT_ID)

    return ctx.layout.open(`${ctx.id}:${id}`, session, { tab: "select" })
  }

  ctx.add(Style, styles)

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
            <Rows
              items={[
                ctx.t("workbench.item.recon"),
                ctx.t("workbench.item.protocol"),
                ctx.t("workbench.item.binary"),
                ctx.t("workbench.item.report"),
              ]}
              badge={ctx.t("status.bound")}
            />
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
  })

  const commands: Record<MagoPanelId, () => string> = {
    interfaces: () => ctx.t("command.interfaces"),
    tools: () => ctx.t("command.tools"),
    traffic: () => ctx.t("command.traffic"),
    activity: () => ctx.t("command.activity"),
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
    }))
  }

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
