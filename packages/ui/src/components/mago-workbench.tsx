/**
 * @file packages/ui/src/components/mago-workbench.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { For, Show, createMemo, createSignal } from "solid-js"
import type { JSX } from "solid-js"
import { Icon } from "@opencode/ui/icon"

/** MagoMode — documented for Open MAGO Kit API/type reference. */
export type MagoMode = "passive" | "active"
/** MagoRunState — documented for Open MAGO Kit API/type reference. */
export type MagoRunState = "queued" | "running" | "completed" | "failed" | "cancelled" | "denied"
/** MagoSeverity — documented for Open MAGO Kit API/type reference. */
export type MagoSeverity = "critical" | "high" | "medium" | "low" | "info"
/** MagoRisk — documented for Open MAGO Kit API/type reference. */
export type MagoRisk = "low" | "medium" | "high"

/** MagoToolMeta — documented for Open MAGO Kit API/type reference. */
export type MagoToolMeta = {
  name: string
  label: string
  category: "recon" | "web" | "osint" | "net" | "cloud" | "defense" | "intel" | "forensics" | "crypto" | "supplychain"
  description: string
  mode: MagoMode
  risk: MagoRisk
  inputTypes: string[]
  estimatedDurationSec?: number
}

/** MagoRun — documented for Open MAGO Kit API/type reference. */
export type MagoRun = {
  id: string
  tool: string
  target: string
  state: MagoRunState
  startedAt?: string
  durationMs?: number
  findingsCount: number
  error?: string
}

/** MagoFinding — documented for Open MAGO Kit API/type reference. */
export type MagoFinding = {
  id: string
  severity: MagoSeverity
  confidence?: number
  title: string
  tool: string
  target: string
  evidence?: string
  recommendation?: string
  raw?: unknown
}

/** MagoWorkbenchProps — documented for Open MAGO Kit API/type reference. */
export type MagoWorkbenchProps = {
  tools: MagoToolMeta[]
  runs?: MagoRun[]
  findings?: MagoFinding[]
  selectedTool?: string
  selectedFindingId?: string
  target?: string
  state?: MagoRunState
  activeTab?: "findings" | "output" | "json" | "history"
  output?: string
  onSelectTool?: (name: string) => void
  onSelectFinding?: (id: string) => void
  onTargetChange?: (value: string) => void
  onRun?: () => void
  onCancel?: () => void
  class?: string
}

const CATEGORIES: Array<MagoToolMeta["category"] | "all"> = [
  "all",
  "recon",
  "web",
  "osint",
  "net",
  "cloud",
  "defense",
  "intel",
  "forensics",
  "crypto",
  "supplychain",
]

function sevTone(sev: MagoSeverity) {
  if (sev === "critical" || sev === "high") return "danger"
  if (sev === "medium") return "warning"
  if (sev === "low") return "info"
  return "neutral"
}

function stateTone(state: MagoRunState) {
  if (state === "completed") return "success"
  if (state === "running" || state === "queued") return "info"
  if (state === "failed" || state === "denied") return "danger"
  if (state === "cancelled") return "warning"
  return "neutral"
}

function stateLabel(state: MagoRunState) {
  const map: Record<MagoRunState, string> = {
    queued: "Na fila",
    running: "Executando",
    completed: "Concluído",
    failed: "Falhou",
    cancelled: "Cancelado",
    denied: "Bloqueado",
  }
  return map[state]
}

function modeLabel(mode: MagoMode) {
  return mode === "active" ? "Ativo" : "Passivo"
}

function riskLabel(risk: MagoRisk) {
  if (risk === "high") return "Alto"
  if (risk === "medium") return "Médio"
  return "Baixo"
}

function fmtMs(ms?: number) {
  if (ms === undefined) return "—"
  if (ms < 1000) return `${ms}ms`
  return `${(ms / 1000).toFixed(1)}s`
}

function Pill(props: { tone?: "neutral" | "info" | "success" | "warning" | "danger"; children: JSX.Element; title?: string }) {
  return (
    <span data-slot="mago-pill" data-tone={props.tone ?? "neutral"} title={props.title}>
      {props.children}
    </span>
  )
}

/** MagoWorkbench — documented for Open MAGO Kit API/type reference. */
export function MagoWorkbench(props: MagoWorkbenchProps) {
  const [query, setQuery] = createSignal("")
  const [cat, setCat] = createSignal<(typeof CATEGORIES)[number]>("all")
  const [mode, setMode] = createSignal<"all" | MagoMode>("all")
  const [tab, setTab] = createSignal<NonNullable<MagoWorkbenchProps["activeTab"]>>(props.activeTab ?? "findings")
  const [sev, setSev] = createSignal<"all" | MagoSeverity>("all")
  const [localTool, setLocalTool] = createSignal(props.selectedTool ?? props.tools[0]?.name ?? "")
  const [localFinding, setLocalFinding] = createSignal(props.selectedFindingId ?? props.findings?.[0]?.id ?? "")
  const [localTarget, setLocalTarget] = createSignal(props.target ?? "")

  const selectedToolName = () => props.selectedTool ?? localTool()
  const selectedFindingId = () => props.selectedFindingId ?? localFinding()
  const targetValue = () => props.target ?? localTarget()

  const tool = createMemo(() => props.tools.find((t) => t.name === selectedToolName()) ?? props.tools[0])

  const filteredTools = createMemo(() => {
    const q = query().toLowerCase().trim()
    return props.tools.filter((t) => {
      if (cat() !== "all" && t.category !== cat()) return false
      if (mode() !== "all" && t.mode !== mode()) return false
      if (!q) return true
      return [t.name, t.label, t.description, t.category, t.mode].join(" ").toLowerCase().includes(q)
    })
  })

  const filteredFindings = createMemo(() => {
    const list = props.findings ?? []
    if (sev() === "all") return list
    return list.filter((f) => f.severity === sev())
  })

  const finding = createMemo(() => {
    const list = props.findings ?? []
    return list.find((f) => f.id === selectedFindingId()) ?? filteredFindings()[0]
  })

  const counts = createMemo(() => {
    const list = props.findings ?? []
    return {
      critical: list.filter((f) => f.severity === "critical").length,
      high: list.filter((f) => f.severity === "high").length,
      medium: list.filter((f) => f.severity === "medium").length,
      low: list.filter((f) => f.severity === "low").length,
      info: list.filter((f) => f.severity === "info").length,
    }
  })

  const runState = () => props.state ?? "completed"
  const canRun = () => !!tool() && !!targetValue().trim() && runState() !== "running"

  const pickTool = (name: string) => {
    setLocalTool(name)
    props.onSelectTool?.(name)
  }

  const pickFinding = (id: string) => {
    setLocalFinding(id)
    props.onSelectFinding?.(id)
  }

  const changeTarget = (value: string) => {
    setLocalTarget(value)
    props.onTargetChange?.(value)
  }

  return (
    <div data-component="mago-workbench" class={props.class}>
      <header data-slot="mago-header">
        <div data-slot="mago-header-title">
          <span data-slot="mago-kicker">MAGO KIT</span>
          <h2 data-slot="mago-title">Security Workbench</h2>
          <p data-slot="mago-subtitle">Descubra ferramentas, execute com escopo e triage achados em uma GUI nativa.</p>
        </div>
        <div data-slot="mago-header-status">
          <Pill tone={stateTone(runState())}>{stateLabel(runState())}</Pill>
          <Pill tone="neutral">{(props.findings ?? []).length} achados</Pill>
          <Pill tone="neutral">{props.tools.length} tools</Pill>
        </div>
      </header>

      <div data-slot="mago-grid">
        <aside data-slot="mago-panel" data-panel="catalog">
          <div data-slot="mago-panel-head">
            <div>
              <div data-slot="mago-panel-title">Catálogo</div>
              <div data-slot="mago-panel-meta">{filteredTools().length} visíveis</div>
            </div>
          </div>

          <label data-slot="mago-search">
            <Icon name="magnifying-glass" />
            <input
              data-slot="mago-input"
              type="search"
              placeholder="Buscar tool, domínio, descrição..."
              value={query()}
              onInput={(e) => setQuery(e.currentTarget.value)}
              aria-label="Buscar ferramenta"
            />
          </label>

          <div data-slot="mago-filter-row" aria-label="Filtro de modo">
            <button data-slot="mago-chip" data-active={mode() === "all"} onClick={() => setMode("all")}>Todos</button>
            <button data-slot="mago-chip" data-active={mode() === "passive"} onClick={() => setMode("passive")}>Passivo</button>
            <button data-slot="mago-chip" data-active={mode() === "active"} onClick={() => setMode("active")}>Ativo</button>
          </div>

          <div data-slot="mago-filter-row" data-wrap aria-label="Filtro de categoria">
            <For each={CATEGORIES}>
              {(c) => (
                <button data-slot="mago-chip" data-active={cat() === c} onClick={() => setCat(c)}>
                  {c === "all" ? "todos" : c}
                </button>
              )}
            </For>
          </div>

          <div data-slot="mago-tool-list" role="listbox" aria-label="Ferramentas MAGO">
            <For each={filteredTools()}>
              {(item) => (
                <button
                  data-slot="mago-tool-item"
                  data-selected={item.name === selectedToolName()}
                  role="option"
                  aria-selected={item.name === selectedToolName()}
                  onClick={() => pickTool(item.name)}
                >
                  <div data-slot="mago-tool-item-top">
                    <span data-slot="mago-tool-name">{item.label}</span>
                    <span data-slot="mago-mode" data-mode={item.mode}>{item.mode}</span>
                  </div>
                  <div data-slot="mago-tool-desc">{item.description}</div>
                  <div data-slot="mago-tool-meta">
                    <span>{item.category}</span>
                    <span>risco {riskLabel(item.risk).toLowerCase()}</span>
                    <Show when={item.estimatedDurationSec}><span>~{item.estimatedDurationSec}s</span></Show>
                  </div>
                </button>
              )}
            </For>
            <Show when={filteredTools().length === 0}>
              <div data-slot="mago-empty">Nenhuma tool encontrada para o filtro atual.</div>
            </Show>
          </div>
        </aside>

        <main data-slot="mago-panel" data-panel="main">
          <div data-slot="mago-runbar">
            <div data-slot="mago-runbar-main">
              <label data-slot="mago-field">
                <span data-slot="mago-label">Alvo</span>
                <input
                  data-slot="mago-input"
                  type="text"
                  placeholder="https://exemplo.com, domínio, IP, CIDR..."
                  value={targetValue()}
                  onInput={(e) => changeTarget(e.currentTarget.value)}
                  aria-label="Alvo"
                />
              </label>
              <div data-slot="mago-field" data-grow="false">
                <span data-slot="mago-label">Tool selecionada</span>
                <div data-slot="mago-selected-tool">
                  <strong>{tool()?.label ?? "—"}</strong>
                  <Show when={tool()}>
                    <span data-slot="mago-selected-tool-meta">{tool()!.name} · {tool()!.category}</span>
                  </Show>
                </div>
              </div>
            </div>

            <div data-slot="mago-runbar-side">
              <div data-slot="mago-run-meta">
                <Show when={tool()}>
                  <Pill tone={tool()!.mode === "active" ? "warning" : "info"}>{modeLabel(tool()!.mode)}</Pill>
                  <Pill tone={tool()!.risk === "high" ? "danger" : tool()!.risk === "medium" ? "warning" : "neutral"}>
                    risco {riskLabel(tool()!.risk).toLowerCase()}
                  </Pill>
                </Show>
                <Pill tone={stateTone(runState())}>{stateLabel(runState())}</Pill>
              </div>
              <div data-slot="mago-actions">
                <Show when={runState() === "running"}>
                  <button data-slot="mago-btn" data-variant="ghost" onClick={() => props.onCancel?.()}>Cancelar</button>
                </Show>
                <button data-slot="mago-btn" data-variant="primary" disabled={!canRun()} onClick={() => props.onRun?.()}>
                  <Icon name="arrow-right" />
                  Executar
                </button>
              </div>
            </div>
          </div>

          <Show when={tool()?.mode === "active"}>
            <div data-slot="mago-banner" data-tone="warning" role="status">
              <Icon name="warning" />
              <div>
                <strong>Ferramenta ativa.</strong> Confirme autorização e escopo antes de executar. A execução pode gerar tráfego no alvo.
              </div>
            </div>
          </Show>

          <Show when={runState() === "denied"}>
            <div data-slot="mago-banner" data-tone="danger" role="status">
              <Icon name="circle-ban-sign" />
              <div>
                <strong>Execução bloqueada por policy/escopo.</strong> Ajuste o alvo ou autorize o escopo para continuar.
              </div>
            </div>
          </Show>

          <Show when={runState() === "failed" && props.runs?.[0]?.error}>
            <div data-slot="mago-banner" data-tone="danger" role="status">
              <Icon name="circle-ban-sign" />
              <div>
                <strong>Falha na execução.</strong> {props.runs?.[0]?.error}
              </div>
            </div>
          </Show>

          <div data-slot="mago-summary">
            <div data-slot="mago-summary-item"><span data-slot="mago-label">Estado</span><strong>{stateLabel(runState())}</strong></div>
            <div data-slot="mago-summary-item"><span data-slot="mago-label">Duração</span><strong>{fmtMs(props.runs?.[0]?.durationMs)}</strong></div>
            <div data-slot="mago-summary-item"><span data-slot="mago-label">Achados</span><strong>{(props.findings ?? []).length}</strong></div>
            <div data-slot="mago-summary-sev">
              <Pill tone="danger">C {counts().critical}</Pill>
              <Pill tone="danger">H {counts().high}</Pill>
              <Pill tone="warning">M {counts().medium}</Pill>
              <Pill tone="info">L {counts().low}</Pill>
              <Pill tone="neutral">I {counts().info}</Pill>
            </div>
          </div>

          <div data-slot="mago-tabs" role="tablist" aria-label="Resultados">
            <button role="tab" aria-selected={tab() === "findings"} data-active={tab() === "findings"} onClick={() => setTab("findings")}>Achados</button>
            <button role="tab" aria-selected={tab() === "output"} data-active={tab() === "output"} onClick={() => setTab("output")}>Output</button>
            <button role="tab" aria-selected={tab() === "json"} data-active={tab() === "json"} onClick={() => setTab("json")}>JSON</button>
            <button role="tab" aria-selected={tab() === "history"} data-active={tab() === "history"} onClick={() => setTab("history")}>Histórico</button>
          </div>

          <div data-slot="mago-results">
            <Show when={tab() === "findings"}>
              <div data-slot="mago-findings">
                <div data-slot="mago-findings-toolbar">
                  <div data-slot="mago-panel-meta">{filteredFindings().length} achado(s)</div>
                  <label data-slot="mago-inline-filter">
                    <span>Severidade</span>
                    <select data-slot="mago-select" value={sev()} onChange={(e) => setSev(e.currentTarget.value as any)} aria-label="Filtrar severidade">
                      <option value="all">Todas</option>
                      <option value="critical">Critical</option>
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                      <option value="info">Info</option>
                    </select>
                  </label>
                </div>

                <div data-slot="mago-table-wrap">
                  <table data-slot="mago-table">
                    <thead>
                      <tr>
                        <th>Sev</th>
                        <th>Achado</th>
                        <th>Tool</th>
                        <th>Alvo</th>
                        <th>Conf.</th>
                      </tr>
                    </thead>
                    <tbody>
                      <For each={filteredFindings()}>
                        {(item) => (
                          <tr
                            data-selected={item.id === selectedFindingId()}
                            onClick={() => pickFinding(item.id)}
                            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") pickFinding(item.id) }}
                            tabIndex={0}
                          >
                            <td><Pill tone={sevTone(item.severity) as any}>{item.severity}</Pill></td>
                            <td data-slot="mago-finding-title">{item.title}</td>
                            <td><code>{item.tool}</code></td>
                            <td data-slot="mago-mono">{item.target}</td>
                            <td>{item.confidence !== undefined ? `${Math.round(item.confidence * 100)}%` : "—"}</td>
                          </tr>
                        )}
                      </For>
                    </tbody>
                  </table>
                  <Show when={filteredFindings().length === 0}>
                    <div data-slot="mago-empty" data-pad="lg">
                      <strong>Nenhum achado.</strong>
                      <span>Execute uma tool ou ajuste os filtros para ver resultados.</span>
                    </div>
                  </Show>
                </div>
              </div>
            </Show>

            <Show when={tab() === "output"}>
              <pre data-slot="mago-code">{props.output || "Sem output. Execute uma ferramenta para ver logs."}</pre>
            </Show>

            <Show when={tab() === "json"}>
              <pre data-slot="mago-code">{JSON.stringify({ tool: tool()?.name, target: targetValue(), state: runState(), findings: props.findings ?? [] }, null, 2)}</pre>
            </Show>

            <Show when={tab() === "history"}>
              <div data-slot="mago-history">
                <For each={props.runs ?? []}>
                  {(run) => (
                    <div data-slot="mago-history-item">
                      <div data-slot="mago-history-main">
                        <Pill tone={stateTone(run.state) as any}>{stateLabel(run.state)}</Pill>
                        <strong>{run.tool}</strong>
                        <span data-slot="mago-mono">{run.target}</span>
                      </div>
                      <div data-slot="mago-history-meta">
                        <span>{run.findingsCount} achados</span>
                        <span>{fmtMs(run.durationMs)}</span>
                      </div>
                    </div>
                  )}
                </For>
                <Show when={(props.runs ?? []).length === 0}>
                  <div data-slot="mago-empty" data-pad="lg">Sem execuções anteriores.</div>
                </Show>
              </div>
            </Show>
          </div>
        </main>

        <aside data-slot="mago-panel" data-panel="detail">
          <div data-slot="mago-panel-head">
            <div>
              <div data-slot="mago-panel-title">Detalhe do achado</div>
              <div data-slot="mago-panel-meta">Evidência e contexto</div>
            </div>
          </div>

          <Show when={finding()} fallback={<div data-slot="mago-empty" data-pad="lg">Selecione um achado para ver detalhes.</div>}>
            {(f) => (
              <div data-slot="mago-detail">
                <div data-slot="mago-detail-head">
                  <Pill tone={sevTone(f().severity) as any}>{f().severity}</Pill>
                  <Show when={f().confidence !== undefined}>
                    <Pill tone="neutral">confiança {Math.round((f().confidence ?? 0) * 100)}%</Pill>
                  </Show>
                </div>
                <h3 data-slot="mago-detail-title">{f().title}</h3>
                <dl data-slot="mago-detail-dl">
                  <div><dt>Tool</dt><dd><code>{f().tool}</code></dd></div>
                  <div><dt>Alvo</dt><dd data-slot="mago-mono">{f().target}</dd></div>
                </dl>

                <Show when={f().evidence}>
                  <div data-slot="mago-detail-block">
                    <div data-slot="mago-label">Evidência</div>
                    <pre data-slot="mago-code" data-compact>{f().evidence}</pre>
                  </div>
                </Show>

                <Show when={f().recommendation}>
                  <div data-slot="mago-detail-block">
                    <div data-slot="mago-label">Recomendação</div>
                    <p data-slot="mago-detail-text">{f().recommendation}</p>
                  </div>
                </Show>

                <div data-slot="mago-detail-block">
                  <div data-slot="mago-label">Raw JSON</div>
                  <pre data-slot="mago-code" data-compact>{JSON.stringify(f().raw ?? f(), null, 2)}</pre>
                </div>

                <div data-slot="mago-detail-actions">
                  <button data-slot="mago-btn" data-variant="ghost" onClick={() => navigator.clipboard?.writeText(JSON.stringify(f(), null, 2))}>Copiar JSON</button>
                </div>
              </div>
            )}
          </Show>
        </aside>
      </div>
    </div>
  )
}
