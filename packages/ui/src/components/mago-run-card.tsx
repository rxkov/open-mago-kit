/**
 * @file packages/ui/src/components/mago-run-card.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Show } from "solid-js"
import { Icon } from "@opencode/ui/icon"
import type { MagoRunState, MagoSeverity } from "./mago-workbench"

/** MagoRunCardProps — documented for Open MAGO Kit API/type reference. */
export type MagoRunCardProps = {
  tool: string
  target: string
  state: MagoRunState
  durationMs?: number
  findings?: { severity: MagoSeverity; title: string }[]
  error?: string
  onOpen?: () => void
}

function label(state: MagoRunState) {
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

function tone(state: MagoRunState) {
  if (state === "completed") return "success"
  if (state === "running" || state === "queued") return "info"
  if (state === "failed" || state === "denied") return "danger"
  if (state === "cancelled") return "warning"
  return "neutral"
}

function fmtMs(ms?: number) {
  if (ms === undefined) return "—"
  if (ms < 1000) return `${ms}ms`
  return `${(ms / 1000).toFixed(1)}s`
}

/** MagoRunCard — documented for Open MAGO Kit API/type reference. */
export function MagoRunCard(props: MagoRunCardProps) {
  const top = () => (props.findings ?? []).slice(0, 3)
  const rest = () => Math.max(0, (props.findings ?? []).length - top().length)

  return (
    <div data-component="mago-run-card" data-state={props.state}>
      <div data-slot="mago-run-card-head">
        <div data-slot="mago-run-card-icon">
          <Icon name="shield" />
        </div>
        <div data-slot="mago-run-card-main">
          <div data-slot="mago-run-card-title-row">
            <span data-slot="mago-run-card-kicker">MAGO KIT</span>
            <span data-slot="mago-pill" data-tone={tone(props.state)}>{label(props.state)}</span>
          </div>
          <div data-slot="mago-run-card-title">
            <code>{props.tool}</code>
            <span data-slot="mago-run-card-arrow">→</span>
            <span data-slot="mago-run-card-target">{props.target}</span>
          </div>
        </div>
        <div data-slot="mago-run-card-meta">{fmtMs(props.durationMs)}</div>
      </div>

      <Show when={props.error}>
        <div data-slot="mago-run-card-error">{props.error}</div>
      </Show>

      <Show when={top().length > 0}>
        <div data-slot="mago-run-card-findings">
          {top().map((f) => (
            <div data-slot="mago-run-card-finding">
              <span data-slot="mago-pill" data-tone={f.severity === "critical" || f.severity === "high" ? "danger" : f.severity === "medium" ? "warning" : f.severity === "low" ? "info" : "neutral"}>
                {f.severity}
              </span>
              <span data-slot="mago-run-card-finding-title">{f.title}</span>
            </div>
          ))}
          <Show when={rest() > 0}>
            <div data-slot="mago-run-card-more">+{rest()} achado(s)</div>
          </Show>
        </div>
      </Show>

      <Show when={props.state === "completed" && top().length === 0 && !props.error}>
        <div data-slot="mago-run-card-empty">Nenhum achado encontrado.</div>
      </Show>

      <div data-slot="mago-run-card-actions">
        <button data-slot="mago-btn" data-variant="ghost" onClick={() => props.onOpen?.()}>
          Abrir no Workbench
        </button>
      </div>
    </div>
  )
}
