/**
 * @file packages/gui-plugins/src/open-mago-kit/websec.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Badge } from "@opencode/ui/badge"
import { Button } from "@opencode/ui/button"
import { TextInput } from "@opencode/ui/text-input"
import { createSignal, For, Match, Show, Switch } from "solid-js"

/** WebSecScreen — documented for Open MAGO Kit API/type reference. */
export type WebSecScreen = "intercept" | "history" | "repeater" | "sitemap" | "scanner" | "fuzzer"

/** WebSecRequest — documented for Open MAGO Kit API/type reference. */
export type WebSecRequest = {
  id: string
  method: string
  host: string
  path: string
  status: number | "PEND"
  length: string
  mime: string
  time: string
  source: string
  state: "pending" | "forwarded" | "dropped" | "replayed"
  requestHeaders: readonly string[]
  responseHeaders: readonly string[]
  requestBody: string
  responseBody: string
  redactions?: readonly string[]
  native?: {
    recordId: string
    url: string
    method: string
  }
}

/** WebSecFinding — documented for Open MAGO Kit API/type reference. */
export type WebSecFinding = {
  id: string
  severity: "critical" | "high" | "medium" | "low" | "info"
  title: string
  path: string
  tool: string
}

/** WebSecTranslate — documented for Open MAGO Kit API/type reference. */
export type WebSecTranslate = (key: string, vars?: Record<string, string>) => string

/** WebSecPlural — documented for Open MAGO Kit API/type reference. */
export type WebSecPlural = (key: string, count: number, vars?: Record<string, string>) => string

/** WebSecAvailability — documented for Open MAGO Kit API/type reference. */
export type WebSecAvailability = { status: "active" | "inactive" | "pending" }

/** WebSecProps — documented for Open MAGO Kit API/type reference. */
export type WebSecProps = {
  t: WebSecTranslate
  plural?: WebSecPlural
  availability?: WebSecAvailability
  requests: readonly WebSecRequest[]
  findings?: readonly WebSecFinding[]
  payloads?: readonly string[]
  screen?: WebSecScreen
  decision?: string
  captureUrl?: string
  captureDecision?: string
  proxyRunning?: boolean
  proxyHost?: string
  proxyPort?: number
  intercept?: boolean
  pending?: number
  onCaptureUrlChange?: (url: string) => void
  onCapture?: (url: string) => void
  onForward?: (request: WebSecRequest) => void
  onDrop?: (request: WebSecRequest) => void
  onReplay?: (request: WebSecRequest) => void
  onSend?: (input: { method: string; url: string; headers: string[]; body: string }) => void
  onRunTool?: (module: string, target: string, args?: string[]) => void
  onStartProxy?: () => void
  onStopProxy?: () => void
  onToggleIntercept?: () => void
}

const screens: readonly WebSecScreen[] = ["intercept", "history", "repeater", "sitemap", "scanner", "fuzzer"]

/** WebSecWorkbench — documented for Open MAGO Kit API/type reference. */
export function WebSecWorkbench(props: WebSecProps) {
  const [screen, setScreen] = createSignal<WebSecScreen>(props.screen ?? "history")
  const [selectedId, setSelectedId] = createSignal(props.requests[0]?.id ?? "")
  const [detailTab, setDetailTab] = createSignal<"request" | "response" | "raw">("request")
  const [filter, setFilter] = createSignal("")
  const [repeatMethod, setRepeatMethod] = createSignal("GET")
  const [repeatUrl, setRepeatUrl] = createSignal("")
  const [repeatHeaders, setRepeatHeaders] = createSignal("")
  const [repeatBody, setRepeatBody] = createSignal("")
  const [toolTarget, setToolTarget] = createSignal("")
  const [toolModule, setToolModule] = createSignal("web_fuzzer")

  const selected = () => props.requests.find((request) => request.id === selectedId()) ?? props.requests[0]
  const select = (request: WebSecRequest) => {
    setSelectedId(request.id)
    setRepeatMethod(request.method)
    setRepeatUrl(request.native?.url ?? `https://${request.host}${request.path}`)
    setRepeatHeaders(request.requestHeaders.join("\n"))
    setRepeatBody(request.requestBody)
  }

  const visible = () => {
    const query = filter().trim().toLowerCase()

    if (!query) return props.requests

    return props.requests.filter((request) =>
      `${request.method} ${request.host} ${request.path} ${request.status} ${request.source}`.toLowerCase().includes(query),
    )
  }

  const emptyMessage = () => (props.requests.length === 0 ? props.t("websec.empty.none") : props.t("websec.empty"))

  const rowState = (request: WebSecRequest) => request.state

  const redactionText = (request: WebSecRequest) =>
    request.redactions?.length ? request.redactions.join(", ") : props.t("websec.redaction.none")

  const hosts = () => [...new Set(props.requests.map((request) => request.host))]

  const requestLines = (request: WebSecRequest) => [
    `${request.method} ${request.path} HTTP/2`,
    ...request.requestHeaders,
    "",
    request.requestBody,
  ]

  const responseLines = (request: WebSecRequest) => [
    `HTTP/2 ${request.status}`,
    ...request.responseHeaders,
    "",
    request.responseBody,
  ]

  const detailLines = (request: WebSecRequest) => {
    if (detailTab() === "request") return requestLines(request)

    if (detailTab() === "response") return responseLines(request)

    return [...requestLines(request), ...responseLines(request)]
  }

  return (
    <section data-component="mk-websec">
      <header data-component="mk-websec-head">
        <h2 data-component="mk-websec-title">{props.t("panel.websec")}</h2>
        <p data-component="mk-websec-copy">{props.t("websec.description")}</p>
        <nav data-component="mk-websec-tabs" aria-label={props.t("websec.nav")}>
          <For each={screens}>
            {(item) => (
              <Button
                size="small"
                variant={screen() === item ? "outline" : "ghost-muted"}
                aria-pressed={screen() === item}
                onClick={() => setScreen(item)}
              >
                {props.t(`websec.screen.${item}`)}
              </Button>
            )}
          </For>
        </nav>
      </header>

      <Show when={props.decision || props.captureDecision}>
        <p data-component="mk-websec-outcome" aria-live="polite">{props.decision ?? props.captureDecision}</p>
      </Show>

      <div data-component="mk-websec-toolbar">
        <span data-component="mk-websec-count">Proxy: {props.proxyRunning ? `on ${props.proxyHost ?? "127.0.0.1"}:${String(props.proxyPort ?? "")}` : "off (configure browser proxy to this host:port)"}</span>
        <span data-component="mk-websec-count" title="For HTTPS interception trust this CA in browser/system">CA: ~/.open-mago-kit/websec-ca/ca.crt</span>
        <Button size="small" variant="outline" onClick={() => (props.proxyRunning ? props.onStopProxy?.() : props.onStartProxy?.())}>
          {props.proxyRunning ? "Stop proxy" : "Start proxy"}
        </Button>
        <Button size="small" variant={props.intercept ? "outline" : "ghost-muted"} aria-pressed={!!props.intercept} onClick={() => props.onToggleIntercept?.()}>
          {props.intercept ? "Intercept: on" : "Intercept: off"}
        </Button>
        <span data-component="mk-websec-count">Pending: {String(props.pending ?? 0)}</span>
        <label data-component="mk-websec-capture">
          <span>{props.t("websec.capture.url")}</span>
          <TextInput
            class="mk-websec-capture-input"
            type="url"
            appearance="small"
            surface="base"
            value={props.captureUrl ?? ""}
            placeholder={props.t("websec.capture.placeholder")}
            onInput={(event) => props.onCaptureUrlChange?.(event.currentTarget.value)}
          />
        </label>
        <Button
          size="small"
          variant="outline"
          disabled={!props.captureUrl?.trim()}
          onClick={() => props.onCapture?.(props.captureUrl?.trim() ?? "")}
        >
          {props.t("websec.capture")}
        </Button>
        <label data-component="mk-websec-filter">
          <span>{props.t("websec.filter")}</span>
          <TextInput
            class="mk-websec-filter-input"
            type="search"
            appearance="small"
            surface="base"
            value={filter()}
            placeholder={props.t("websec.filter.placeholder")}
            onInput={(event) => setFilter(event.currentTarget.value)}
          />
        </label>
        <span data-component="mk-websec-count">
          {props.t("websec.count", { count: String(visible().length) })}
        </span>
      </div>

      <Switch>
        <Match when={screen() === "history" || screen() === "intercept"}>
          <div data-component="mk-websec-body">
            <div data-component="mk-websec-table" role="table" aria-label={props.t("websec.requests")}>
              <div data-component="mk-websec-table-head" role="row">
                <span role="columnheader">{props.t("websec.col.method")}</span>
                <span role="columnheader">{props.t("websec.col.path")}</span>
                <span role="columnheader">{props.t("websec.col.status")}</span>
              </div>
              <Show
                when={visible().length > 0}
                fallback={<p data-component="mk-websec-empty">{emptyMessage()}</p>}
              >
                <For each={visible()}>
                  {(request, index) => (
                    <div
                      role="row"
                      tabindex="0"
                      aria-selected={selected()?.id === request.id}
                      data-component="mk-websec-row"
                      data-selected={selected()?.id === request.id}
                      data-state={rowState(request)}
                      data-source={request.native ? "native" : request.source}
                      onClick={() => select(request)}
                      onKeyDown={(event) => {
                        const rows = Array.from(event.currentTarget.parentElement?.querySelectorAll<HTMLElement>('[data-component="mk-websec-row"]') ?? [])
                        const idx = rows.indexOf(event.currentTarget)

                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault()
                          select(request)
                        }

                        if (event.key === "ArrowDown" && idx >= 0) {
                          event.preventDefault()
                          rows[idx + 1]?.focus()

                          const next = visible()[idx + 1]

                          if (next) select(next)
                        }

                        if (event.key === "ArrowUp" && idx >= 0) {
                          event.preventDefault()
                          rows[idx - 1]?.focus()

                          const prev = visible()[idx - 1]

                          if (prev) select(prev)
                        }
                      }}
                    >
                      <span role="cell" data-component="mk-websec-method" data-method={request.method}>
                        {request.method}
                      </span>
                      <span role="cell" data-component="mk-websec-path">
                        <span>{request.host}{request.path}</span>
                        <span>
                          {request.state} · {request.native ? `Native evidence ${request.native.recordId}` : request.source}
                        </span>
                      </span>
                      <span role="cell" data-status={request.status}>
                        {String(request.status)}
                      </span>
                    </div>
                  )}
                </For>
              </Show>
            </div>

            <div data-component="mk-websec-detail">
              <Show when={selected()} fallback={<p data-component="mk-websec-empty">{props.t("websec.detail.empty")}</p>}>
                {(request) => (
                  <>
                    <header data-component="mk-websec-detail-head">
                      <span data-component="mk-websec-method" data-method={request().method}>
                        {request().method}
                      </span>
                      <span data-component="mk-websec-detail-path">{request().path}</span>
                      <Badge appearance="compact"><span data-component="mk-websec-state">{request().state}</span></Badge>
                    </header>
                    <p data-component="mk-websec-redaction">{props.t("websec.redaction")}: {redactionText(request())}</p>
                    <div data-component="mk-websec-detail-tabs" role="tablist">
                      <For each={["request", "response", "raw"] as const}>
                        {(tab) => (
                          <Button
                            size="small"
                            variant={detailTab() === tab ? "outline" : "ghost-muted"}
                            role="tab"
                            aria-selected={detailTab() === tab}
                            onClick={() => setDetailTab(tab)}
                          >
                            {props.t(`websec.tab.${tab}`)}
                          </Button>
                        )}
                      </For>
                    </div>
                    <pre data-component="mk-websec-code">
                      <For each={detailLines(request())}>
                        {(line) => <span>{line || " "}</span>}
                      </For>
                    </pre>
                    <Show when={screen() === "intercept"}>
                      <div data-component="mk-websec-actions">
                        <Button
                          size="small"
                          variant="submit"
                          onClick={() => props.onForward?.(request())}
                        >
                          {props.t("websec.forward")}
                        </Button>
                        <Button
                          size="small"
                          variant="danger"
                          onClick={() => props.onDrop?.(request())}
                        >
                          {props.t("websec.drop")}
                        </Button>
                      </div>
                    </Show>
                  </>
                )}
              </Show>
            </div>
          </div>
        </Match>

        <Match when={screen() === "repeater"}>
          <div data-component="mk-websec-body">
            <div data-component="mk-websec-editor">
              <p data-component="mk-websec-copy">{props.t("websec.repeater")}</p>
              <div style={{ display: "grid", gap: "8px" }}>
                <TextInput type="text" appearance="small" surface="base" value={repeatMethod()} placeholder="GET" onInput={(e) => setRepeatMethod(e.currentTarget.value)} />
                <TextInput type="url" appearance="small" surface="base" value={repeatUrl()} placeholder="https://target/path" onInput={(e) => setRepeatUrl(e.currentTarget.value)} />
                <textarea value={repeatHeaders()} placeholder={"Header: value\nHeader2: value"} onInput={(e) => setRepeatHeaders(e.currentTarget.value)} />
                <textarea value={repeatBody()} placeholder="request body" onInput={(e) => setRepeatBody(e.currentTarget.value)} />
              </div>
              <div data-component="mk-websec-actions">
                <Button size="small" variant="submit" disabled={!repeatUrl().trim()} onClick={() => props.onSend?.({ method: repeatMethod() || "GET", url: repeatUrl().trim(), headers: repeatHeaders().split(/\n/).map((s) => s.trim()).filter(Boolean), body: repeatBody() })}>
                  {props.t("websec.send")}
                </Button>
                <Show when={selected()}>{(request) => <Button size="small" variant="outline" onClick={() => props.onReplay?.(request())}>Replay original</Button>}</Show>
              </div>
            </div>
            <Show when={selected()} fallback={<p data-component="mk-websec-empty">{props.t("websec.detail.empty")}</p>}>
              {(request) => <pre data-component="mk-websec-code"><For each={responseLines(request())}>{(line) => <span>{line || " "}</span>}</For></pre>}
            </Show>
          </div>
        </Match>

        <Match when={screen() === "sitemap"}>
          <div data-component="mk-websec-body">
            <For each={hosts()}>
              {(host) => (
                <div data-component="mk-websec-tree">
                  <p data-component="mk-websec-copy">{host}</p>
                  <For each={props.requests.filter((request) => request.host === host)}>
                    {(request) => (
                      <div data-component="mk-websec-tree-row">
                        <span data-component="mk-websec-method" data-method={request.method}>
                          {request.method}
                        </span>
                        <span>{request.path}</span>
                        <span data-status={request.status}>{String(request.status)}</span>
                      </div>
                    )}
                  </For>
                </div>
              )}
            </For>
          </div>
        </Match>

        <Match when={screen() === "scanner"}>
          <div data-component="mk-websec-body">
            <div data-component="mk-websec-editor">
              <p data-component="mk-websec-copy">Run real mago-kit web scan module</p>
              <TextInput type="text" appearance="small" surface="base" value={toolTarget() || repeatUrl() || props.captureUrl || ""} placeholder="https://target" onInput={(e) => setToolTarget(e.currentTarget.value)} />
              <TextInput type="text" appearance="small" surface="base" value={toolModule()} placeholder="web_vuln_scan / header_audit / tls_probe / sqli_probe ..." onInput={(e) => setToolModule(e.currentTarget.value)} />
              <Button size="small" variant="submit" onClick={() => props.onRunTool?.(toolModule() || "web_vuln_scan", toolTarget() || repeatUrl() || props.captureUrl || "")}>Run scan</Button>
            </div>
            <div data-component="mk-websec-table" role="table" aria-label={props.t("websec.findings.empty")}>
              <div data-component="mk-websec-table-head" role="row"><span role="columnheader">{props.t("websec.col.severity")}</span><span role="columnheader">{props.t("websec.col.title")}</span></div>
              <For each={props.findings ?? []} fallback={<p data-component="mk-websec-empty">{props.t("websec.findings.empty")}</p>}>
                {(finding) => (<div role="row" data-component="mk-websec-finding"><span role="cell" data-severity={finding.severity}>{finding.severity}</span><span role="cell" data-component="mk-websec-path"><span>{finding.title}</span><span>{finding.id} · {finding.path} · {finding.tool}</span></span></div>)}
              </For>
            </div>
          </div>
        </Match>

        <Match when={screen() === "fuzzer"}>
          <div data-component="mk-websec-body">
            <div data-component="mk-websec-editor">
              <p data-component="mk-websec-copy">Run real mago-kit fuzzer/discovery module</p>
              <TextInput type="text" appearance="small" surface="base" value={toolTarget() || repeatUrl() || props.captureUrl || ""} placeholder="https://target" onInput={(e) => setToolTarget(e.currentTarget.value)} />
              <TextInput type="text" appearance="small" surface="base" value={toolModule() === "web_vuln_scan" ? "web_fuzzer" : toolModule()} placeholder="web_fuzzer / dir_bruteforce / param_discover ..." onInput={(e) => setToolModule(e.currentTarget.value)} />
              <Button size="small" variant="submit" onClick={() => props.onRunTool?.(toolModule() || "web_fuzzer", toolTarget() || repeatUrl() || props.captureUrl || "")}>Run fuzzer</Button>
            </div>
            <div data-component="mk-websec-matrix" role="table" aria-label={props.t("websec.payloads")}>
              <p data-component="mk-websec-empty">Fuzzer runs as real mago-kit module; output appears in OSINT Run/Findings.</p>
            </div>
          </div>
        </Match>
      </Switch>

      <section data-component="mk-websec-summary">
        <div data-component="mk-websec-summary-row">
          <span>{props.t("websec.target.label")}</span>
          <strong>{hosts()[0] ?? props.t("websec.target.unset")}</strong>
        </div>
        <For
          each={props.requests.filter((request) => request.state === "pending").slice(0, 5)}
          fallback={<p data-component="mk-websec-empty">{props.t("websec.queue.empty")}</p>}
        >
          {(request) => (
            <div data-component="mk-websec-summary-row">
              <span>{props.t("websec.queue")}</span>
              <strong>{request.method} {request.path}</strong>
            </div>
          )}
        </For>
        <div data-component="mk-websec-summary-row">
          <span>{props.t("websec.redaction")}</span>
          <Badge appearance="compact">{props.t("websec.active")}</Badge>
        </div>
        <div data-component="mk-websec-summary-row">
          <span>{props.t("websec.capture.decision")}</span>
          <strong>{props.captureDecision ?? props.t("websec.capture.none")}</strong>
        </div>
        <div data-component="mk-websec-summary-row">
          <span>{props.t("websec.decision")}</span>
          <strong>{props.decision ?? props.t("websec.decision.none")}</strong>
        </div>
      </section>
    </section>
  )
}
