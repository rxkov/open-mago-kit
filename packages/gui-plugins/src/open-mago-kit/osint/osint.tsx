/**
 * @file packages/gui-plugins/src/open-mago-kit/osint/osint.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Badge } from "@opencode/ui/badge"
import { Button } from "@opencode/ui/button"
import { TextInput } from "@opencode/ui/text-input"
import { For, Match, Show, Switch, createMemo, createSignal } from "solid-js"
import { createStore } from "solid-js/store"
import type { OsintCategory, OsintContextNote, OsintFinding, OsintModule, OsintScreen, OsintWorkbenchProps } from "./types"

const screens: readonly OsintScreen[] = ["overview", "catalog", "run", "findings", "graph", "history"]

const categories: readonly OsintCategory[] = ["domain", "network", "web", "identity", "footprint", "breach", "threat", "cloud", "geo", "media", "business"]

/** OsintWorkbench — documented for Open MAGO Kit API/type reference. */
export function OsintWorkbench(props: OsintWorkbenchProps & { onAddContext?: (note: { title: string; body: string; source: string }) => void; notes?: readonly OsintContextNote[] }) {
  const [screen, setScreen] = createSignal<OsintScreen>(props.screen ?? "overview")
  const [query, setQuery] = createSignal("")
  const [cat, setCat] = createSignal<OsintCategory | "all">("all")
  const [mode, setMode] = createSignal<"all" | "passive" | "active">("all")
  const [selectedModuleId, setSelectedModuleId] = createSignal(props.modules[0]?.id ?? "")
  const [selectedFindingId, setSelectedFindingId] = createSignal(props.findings[0]?.id ?? "")
  const [noteDraft, setNoteDraft] = createSignal("")
  const [localNotes, setLocalNotes] = createStore<OsintContextNote[]>([])
  const [args, setArgs] = createSignal("")

  const filteredModules = createMemo(() => {
    const q = query().trim().toLowerCase()

    return props.modules.filter((mod) => {

      if (cat() !== "all" && mod.category !== cat()) return false

      if (mode() !== "all" && mod.mode !== mode()) return false

      if (!q) return true

      return `${mod.id} ${mod.name} ${mod.description} ${mod.tags.join(" ")} ${mod.source}`.toLowerCase().includes(q)
    })
  })

  const selectedModule = createMemo(() => props.modules.find((mod) => mod.id === selectedModuleId()) ?? filteredModules()[0])
  const selectedFinding = createMemo(() => props.findings.find((item) => item.id === selectedFindingId()) ?? props.findings[0])


  const notes = createMemo(() => props.notes ?? localNotes)

  const addNote = (title: string, body: string, source: string) => {
    const value = body.trim()

    if (!value) return

    const note = { id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, title, body: value, source, createdAt: new Date().toISOString() }

    if (props.onAddContext) props.onAddContext({ title, body: value, source })
    else setLocalNotes(localNotes.length, note)

    setNoteDraft("")
  }

  return (
    <section data-component="mk-osint">
      <header data-component="mk-osint-head">
        <h2 data-component="mk-osint-title">{props.t("osint.title")}</h2>
        <p data-component="mk-osint-copy">{props.t("osint.description")}</p>
        <nav data-component="mk-osint-tabs" aria-label={props.t("osint.nav")}>
          <For each={screens}>
            {(item) => (
              <Button size="small" variant={screen() === item ? "outline" : "ghost-muted"} aria-pressed={screen() === item} onClick={() => setScreen(item)}>
                {props.t(`osint.screen.${item}`)}
              </Button>
            )}
          </For>
        </nav>
      </header>

      <div data-component="mk-osint-stats">
        <div data-component="mk-osint-stat"><strong>{String(props.stats.modules)}</strong><span>{props.t("osint.stat.modules")}</span></div>
        <div data-component="mk-osint-stat"><strong>{String(props.stats.activeRuns)}</strong><span>{props.t("osint.stat.activeRuns")}</span></div>
        <div data-component="mk-osint-stat"><strong>{String(props.stats.findings)}</strong><span>{props.t("osint.stat.findings")}</span></div>
        <div data-component="mk-osint-stat"><strong data-severity="critical">{String(props.stats.critical)}</strong><span>{props.t("osint.stat.critical")}</span></div>
      </div>

      <div data-component="mk-osint-filters" aria-label={props.t("osint.domains")}>
        <For each={categories}>
          {(item) => {

            const count = props.modules.filter((mod) => mod.category === item).length

            return <span data-component="mk-osint-pill">{item} · {String(count)}</span>
          }}
        </For>
      </div>



      <Switch>
        <Match when={screen() === "overview"}>
          <div data-component="mk-osint-layout">
            <div data-component="mk-osint-section">
              <p data-component="mk-osint-copy">{props.t("osint.overview.profile")}</p>
              <Show when={props.profile} fallback={<p data-component="mk-osint-muted">{props.t("osint.empty")}</p>}>
                {(profile) => (
                  <div data-component="mk-osint-detail">
                    <div data-component="mk-osint-kv"><span>{props.t("osint.field.target")}</span><strong>{profile().target} · {profile().targetType}</strong></div>
                    <p data-component="mk-osint-muted">{profile().summary}</p>
                    <div data-component="mk-osint-table">
                      <For each={profile().signals}>
                        {(signal) => (
                          <div data-component="mk-osint-kv"><span>{signal.label}</span><strong data-risk={signal.risk}>{signal.value}</strong></div>
                        )}
                      </For>
                    </div>
                  </div>
                )}
              </Show>
              <p data-component="mk-osint-copy">{props.t("osint.overview.recentRuns")}</p>
              <div data-component="mk-osint-table">
                <For each={props.runs.slice(0, 5)}>
                  {(run) => (
                    <div data-component="mk-osint-row">
                      <span data-state={run.state}>{run.state}</span>
                      <span data-component="mk-osint-path"><span>{run.module}</span><span>{run.target} · {run.message}</span></span>
                      <span>{run.mode}</span>
                      <span>{String(run.findings)}</span>
                    </div>
                  )}
                </For>
              </div>
            </div>
            <div data-component="mk-osint-section">
              <p data-component="mk-osint-copy">{props.t("osint.overview.topFindings")}</p>
              <div data-component="mk-osint-table">
                <For each={props.findings.slice(0, 5)}>
                  {(finding) => (
                    <div data-component="mk-osint-row" style={{ "grid-template-columns": "90px minmax(0,1fr) 80px 70px" }}>
                      <span data-severity={finding.severity}>{finding.severity}</span>
                      <span data-component="mk-osint-path"><span>{finding.title}</span><span>{finding.target} · {finding.module}</span></span>
                      <span>{finding.source}</span>
                      <span>{finding.redacted ? "redacted" : "clear"}</span>
                    </div>
                  )}
                </For>
              </div>
            </div>
          </div>
        </Match>

        <Match when={screen() === "catalog"}>
          <div data-component="mk-osint-filters">
            <label style={{ display: "grid", gap: "4px", flex: "1", "max-width": "420px" }}>
              <span data-component="mk-osint-muted">{props.t("osint.filter.search")}</span>
              <TextInput type="search" appearance="small" surface="base" value={query()} placeholder={props.t("osint.filter.search.placeholder")} onInput={(e) => setQuery(e.currentTarget.value)} />
            </label>
            <div data-component="mk-osint-actions">
              <Button size="small" variant={cat() === "all" ? "outline" : "ghost-muted"} onClick={() => setCat("all")}>{props.t("osint.filter.all")}</Button>
              <For each={categories}>{(item) => <Button size="small" variant={cat() === item ? "outline" : "ghost-muted"} onClick={() => setCat(item)}>{item}</Button>}</For>
            </div>
            <div data-component="mk-osint-actions">
              <For each={["all", "passive", "active"] as const}>{(item) => <Button size="small" variant={mode() === item ? "outline" : "ghost-muted"} onClick={() => setMode(item)}>{item}</Button>}</For>
            </div>
          </div>
          <div data-component="mk-osint-layout">
            <div data-component="mk-osint-table" role="table" aria-label={props.t("osint.catalog")}>
              <For each={filteredModules()} fallback={<p data-component="mk-osint-muted">{props.t("osint.empty")}</p>}>
                {(mod) => (
                  <div role="row" data-component="mk-osint-row" data-clickable="true" data-selected={selectedModule()?.id === mod.id} onClick={() => setSelectedModuleId(mod.id)}>
                    <span data-component="mk-osint-pill">{mod.category}</span>
                    <span data-component="mk-osint-path"><span>{mod.name}</span><span>{mod.description}</span></span>
                    <span data-risk={mod.risk}>{mod.mode}</span>
                    <span>{mod.source}</span>
                  </div>
                )}
              </For>
            </div>
            <Show when={selectedModule()}>{(mod) => <ModuleDetail t={props.t} mod={mod()} />}</Show>
          </div>
        </Match>

        <Match when={screen() === "run"}>
          <div data-component="mk-osint-layout">
            <div data-component="mk-osint-section">
              <p data-component="mk-osint-copy">{props.t("osint.run.stream")}</p>
              <div data-component="mk-osint-table">
                <For each={props.runs}>
                  {(run) => (
                    <div data-component="mk-osint-row">
                      <span data-state={run.state}>{run.state}</span>
                      <span data-component="mk-osint-path"><span>{run.module} → {run.target}</span><span>{run.message}</span></span>
                      <span>{run.mode}</span>
                      <span>{run.durationMs ? `${run.durationMs}ms` : "-"}</span>
                    </div>
                  )}
                </For>
              </div>
            </div>
            <div data-component="mk-osint-detail">
              <p data-component="mk-osint-copy">{props.t("osint.run.target")}</p>
              <label style={{ display: "grid", gap: "4px" }}>
                <span data-component="mk-osint-muted">{props.t("osint.field.target")}</span>
                <TextInput type="text" appearance="small" surface="base" value={props.selectedTarget ?? ""} placeholder="example.com / 1.2.3.4 / https://..." onInput={(e) => props.onTargetChange?.(e.currentTarget.value)} />
              </label>
              <label style={{ display: "grid", gap: "4px" }}>
                <span data-component="mk-osint-muted">Module</span>
                <TextInput type="text" appearance="small" surface="base" value={selectedModule()?.id ?? ""} placeholder="whois_osint / dns_deep / nmap_quick ..." onInput={(e) => setSelectedModuleId(e.currentTarget.value)} />
              </label>
              <label style={{ display: "grid", gap: "4px" }}>
                <span data-component="mk-osint-muted">Args (optional)</span>
                <TextInput type="text" appearance="small" surface="base" value={args()} placeholder="--flag value (passed to mago.cli run)" onInput={(e) => setArgs(e.currentTarget.value)} />
              </label>
              <div data-component="mk-osint-actions">
                <Button size="small" variant="submit" disabled={!props.selectedTarget?.trim() || !(selectedModule()?.id || selectedModuleId())} onClick={() => props.onRun?.(selectedModuleId() || selectedModule()?.id || "", props.selectedTarget?.trim() ?? "", args().trim() ? args().trim().split(/\s+/) : [])}>{props.t("osint.run.start")}</Button>
              </div>
              <pre data-component="mk-osint-code">{`$ python3 -m mago.cli run ${selectedModuleId() || "<module>"} ${props.selectedTarget ?? "<target>"} ${args()}\n[real] local mago-kit-ui execution (PYTHONPATH=src)\n[ok] output captured in Run/Findings`}</pre>
            </div>
          </div>
        </Match>

        <Match when={screen() === "findings"}>
          <div data-component="mk-osint-layout">
            <div data-component="mk-osint-table">
              <For each={props.findings}>
                {(finding) => (
                  <div data-component="mk-osint-row" data-clickable="true" data-selected={selectedFinding()?.id === finding.id} style={{ "grid-template-columns": "90px minmax(0,1fr) 90px 80px" }} onClick={() => setSelectedFindingId(finding.id)}>
                    <span data-severity={finding.severity}>{finding.severity}</span>
                    <span data-component="mk-osint-path"><span>{finding.title}</span><span>{finding.target} · {finding.module}</span></span>
                    <span>{finding.category}</span>
                    <span>{finding.redacted ? "redacted" : "clear"}</span>
                  </div>
                )}
              </For>
            </div>
            <Show when={selectedFinding()}>{(finding) => <FindingDetail t={props.t} finding={finding()} draft={noteDraft()} onDraft={setNoteDraft} onAdd={addNote} />}</Show>
          </div>
        </Match>

        <Match when={screen() === "graph"}>
          <div data-component="mk-osint-layout">
            <div data-component="mk-osint-graph">
              <p data-component="mk-osint-copy">{props.t("osint.graph.edges")}</p>
              <For each={props.graph.edges}>
                {(edge) => (
                  <div data-component="mk-osint-edge">
                    <span>{labelFor(props.graph, edge.from)}</span>
                    <span>{edge.label}</span>
                    <span>{labelFor(props.graph, edge.to)}</span>
                  </div>
                )}
              </For>
            </div>
            <div data-component="mk-osint-detail">
              <p data-component="mk-osint-copy">{props.t("osint.graph.nodes")}</p>
              <For each={props.graph.nodes}>
                {(node) => (
                  <div data-component="mk-osint-kv"><span>{node.kind}</span><strong data-severity={node.severity}>{node.label}</strong></div>
                )}
              </For>
            </div>
          </div>
        </Match>

        <Match when={screen() === "history"}>
          <div data-component="mk-osint-layout">
            <div data-component="mk-osint-table">
              <For each={props.runs}>
                {(run) => (
                  <div data-component="mk-osint-row" style={{ "grid-template-columns": "100px 120px minmax(0,1fr) 90px 80px" }}>
                    <span>{run.id}</span>
                    <span data-state={run.state}>{run.state}</span>
                    <span data-component="mk-osint-path"><span>{run.module} · {run.target}</span><span>{run.startedAt}</span></span>
                    <span>{run.source}</span>
                    <span>{String(run.findings)}</span>
                  </div>
                )}
              </For>
            </div>
            <div data-component="mk-osint-detail">
              <p data-component="mk-osint-copy">{props.t("osint.context.title")}</p>
              <p data-component="mk-osint-muted">{props.t("osint.context.description")}</p>
              <div data-component="mk-osint-table">
                <For each={notes()} fallback={<p data-component="mk-osint-muted">{props.t("osint.context.empty")}</p>}>
                  {(note) => (
                    <div data-component="mk-osint-card">
                      <div data-component="mk-osint-kv"><span>{note.title}</span><strong>{note.source}</strong></div>
                      <pre data-component="mk-osint-code">{note.body}</pre>
                    </div>
                  )}
                </For>
              </div>
            </div>
          </div>
        </Match>
      </Switch>
    </section>
  )
}

function ModuleDetail(props: { t: OsintWorkbenchProps["t"]; mod: OsintModule }) {
  return (
    <div data-component="mk-osint-detail">
      <p data-component="mk-osint-copy">{props.mod.name}</p>
      <div data-component="mk-osint-kv"><span>{props.t("osint.field.id")}</span><strong>{props.mod.id}</strong></div>
      <div data-component="mk-osint-kv"><span>{props.t("osint.field.category")}</span><strong>{props.mod.category}</strong></div>
      <div data-component="mk-osint-kv"><span>{props.t("osint.field.mode")}</span><strong data-risk={props.mod.risk}>{props.mod.mode} / {props.mod.risk}</strong></div>
      <div data-component="mk-osint-kv"><span>{props.t("osint.field.inputs")}</span><strong>{props.mod.inputTypes.join(", ")}</strong></div>
      <div data-component="mk-osint-kv"><span>{props.t("osint.field.source")}</span><strong>{props.mod.source} / {props.mod.status}</strong></div>
      <div data-component="mk-osint-kv"><span>{props.t("osint.field.cost")}</span><strong>{props.mod.costCredits ?? "-"} cr · {props.mod.estimatedDurationSec ?? "-"}s</strong></div>
      <pre data-component="mk-osint-code">{props.mod.description}\n\ntags: {props.mod.tags.join(", ")}</pre>
    </div>
  )
}

function FindingDetail(props: { t: OsintWorkbenchProps["t"]; finding: OsintFinding; draft: string; onDraft: (value: string) => void; onAdd: (title: string, body: string, source: string) => void }) {
  const [picked, setPicked] = createSignal("")

  const capture = () => {
    const value = window.getSelection?.()?.toString().trim() ?? ""

    if (value) setPicked(value)
  }

  const quote = () => picked() || props.finding.evidence

  return (
    <div data-component="mk-osint-detail">
      <p data-component="mk-osint-copy">{props.finding.title}</p>
      <div data-component="mk-osint-kv"><span>{props.t("osint.field.severity")}</span><strong data-severity={props.finding.severity}>{props.finding.severity}</strong></div>
      <div data-component="mk-osint-kv"><span>{props.t("osint.field.module")}</span><strong>{props.finding.module} · {props.finding.source}</strong></div>
      <div data-component="mk-osint-kv"><span>{props.t("osint.field.target")}</span><strong>{props.finding.target}</strong></div>
      <div data-component="mk-osint-kv"><span>{props.t("osint.field.redacted")}</span><strong>{props.finding.redacted ? "yes" : "no"}</strong></div>
      <pre data-component="mk-osint-code" onMouseUp={capture} onKeyUp={capture}>{props.finding.evidence}</pre>
      <div data-component="mk-osint-actions">
        <For each={props.finding.pivots}>{(pivot) => <Badge appearance="compact">{pivot}</Badge>}</For>
      </div>
      <div data-component="mk-osint-section">
        <p data-component="mk-osint-copy">{props.t("osint.context.add")}</p>
        <Show when={picked()}><pre data-component="mk-osint-code">{picked()}</pre></Show>
        <textarea data-component="mk-osint-note-input" value={props.draft} placeholder={props.t("osint.context.placeholder")} onInput={(e) => props.onDraft(e.currentTarget.value)} />
        <div data-component="mk-osint-actions">
          <Button size="small" variant="outline" onClick={() => props.onAdd(props.finding.title, quote(), `finding:${props.finding.id}`)}>{props.t("osint.context.addSelection")}</Button>
          <Button size="small" variant="ghost-muted" onClick={() => props.onAdd(props.finding.title, props.draft, `finding:${props.finding.id}`)} disabled={!props.draft.trim()}>{props.t("osint.context.addNote")}</Button>
        </div>
      </div>
    </div>
  )
}

function labelFor(graph: OsintWorkbenchProps["graph"], id: string) {
  return graph.nodes.find((node) => node.id === id)?.label ?? id
}
