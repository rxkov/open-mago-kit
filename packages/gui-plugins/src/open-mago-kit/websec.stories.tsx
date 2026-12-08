/**
 * @file packages/gui-plugins/src/open-mago-kit/websec.stories.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { createSignal } from "solid-js"
import { WebSecWorkbench, type WebSecFinding, type WebSecRequest, type WebSecScreen, type WebSecTranslate } from "./websec"
import webSecStyles from "./websec.css?inline"

const labels = {
  "panel.websec": "MAGO WebSec",
  "websec.brand": "WEBSEC",
  "websec.description": "Native HTTP evidence, replay decisions and scope controls from the open MAGO Kit service.",
  "websec.nav": "Web security tools",
  "websec.screen.intercept": "Intercept",
  "websec.screen.history": "HTTP history",
  "websec.screen.repeater": "Repeater",
  "websec.screen.sitemap": "Site map",
  "websec.screen.scanner": "Scanner",
  "websec.screen.fuzzer": "Fuzzer",
  "websec.capture": "Capture live",
  "websec.capture.url": "Capture URL",
  "websec.capture.placeholder": "https://target.example/path",
  "websec.capture.decision": "Capture decision",
  "websec.capture.none": "No capture yet",
  "websec.capture.failed": "Capture failed",
  "websec.action.failed": "WebSec action failed",
  "websec.toolbox": "Toolbox",
  "websec.filter": "Filter traffic",
  "websec.filter.placeholder": "method, host, path, status",
  "websec.count": "{{count}} requests",
  "websec.requests": "Captured requests",
  "websec.col.#": "#",
  "websec.col.method": "Method",
  "websec.col.path": "Path",
  "websec.col.status": "Status",
  "websec.col.length": "Length",
  "websec.col.type": "Type",
  "websec.col.time": "Time",
  "websec.col.source": "Source",
  "websec.col.id": "ID",
  "websec.col.severity": "Severity",
  "websec.col.title": "Finding",
  "websec.col.tool": "Tool",
  "websec.col.payload": "Payload",
  "websec.col.signal": "Signal",
  "websec.empty": "No requests match this filter.",
  "websec.detail.empty": "Select a request to inspect it.",
  "websec.tab.request": "Request",
  "websec.tab.response": "Response",
  "websec.tab.raw": "Raw",
  "websec.forward": "Forward",
  "websec.drop": "Drop",
  "websec.repeater": "Replay buffer",
  "websec.send": "Send request",
  "websec.findings.empty": "No findings in this scope.",
  "websec.payloads": "Payload set",
  "websec.payloads.empty": "No payloads loaded.",
  "websec.signal.none": "None",
  "websec.signal.hit": "Hit",
  "websec.scope": "Scope",
  "websec.scope.target": "Target",
  "websec.scope.unset": "Not set",
  "websec.queue": "Intercept queue",
  "websec.queue.empty": "Queue clear.",
  "websec.policy": "Evidence policy",
  "websec.redaction": "Redaction",
  "websec.active": "Active",
  "websec.decision": "Replay decision",
  "websec.decision.none": "No replay yet",
  "websec.replay.unavailable": "Native replay references are unavailable for this request.",
} satisfies Record<string, string>

const t: WebSecTranslate = (key, vars) => {
  let value = Object.entries(labels).find(([name]) => name === key)?.[1] ?? key

  for (const [name, replacement] of Object.entries(vars ?? {})) value = value.replace(`{{${name}}}`, replacement)

  return value
}

const requests: readonly WebSecRequest[] = [
  {
    id: "req-001",
    method: "GET",
    host: "target.mago.team",
    path: "/api/v1/session",
    status: 200,
    length: "1.8k",
    mime: "json",
    time: "18ms",
    source: "proxy",
    state: "forwarded",
    requestHeaders: ["Host: target.mago.team", "Accept: application/json", "Authorization: REDACTED"],
    responseHeaders: ["Content-Type: application/json", "Cache-Control: no-store"],
    requestBody: "",
    responseBody: '{"session":"active","scope":"lab"}',
  },
  {
    id: "req-002",
    method: "POST",
    host: "target.mago.team",
    path: "/api/v1/login",
    status: 302,
    length: "312",
    mime: "html",
    time: "42ms",
    source: "proxy",
    state: "pending",
    requestHeaders: ["Host: target.mago.team", "Content-Type: application/x-www-form-urlencoded"],
    responseHeaders: ["Location: /dashboard", "Set-Cookie: REDACTED"],
    requestBody: "user=operator&password=REDACTED",
    responseBody: "Redirecting to /dashboard",
  },
  {
    id: "req-003",
    method: "GET",
    host: "assets.mago.team",
    path: "/static/app.js",
    status: 200,
    length: "84k",
    mime: "script",
    time: "9ms",
    source: "crawler",
    state: "forwarded",
    requestHeaders: ["Host: assets.mago.team", "Accept: */*"],
    responseHeaders: ["Content-Type: text/javascript", "ETag: REDACTED"],
    requestBody: "",
    responseBody: "window.MAGO = { ready: true };",
  },
  {
    id: "req-004",
    method: "POST",
    host: "target.mago.team",
    path: "/graphql",
    status: 403,
    length: "684",
    mime: "json",
    time: "121ms",
    source: "repeater",
    state: "replayed",
    requestHeaders: ["Host: target.mago.team", "Content-Type: application/json"],
    responseHeaders: ["Content-Type: application/json", "X-Trace: REDACTED"],
    requestBody: '{"query":"{ users { email } }"}',
    responseBody: '{"errors":[{"message":"Forbidden"}]}',
  },
  {
    id: "req-005",
    method: "GET",
    host: "target.mago.team",
    path: "/admin/export",
    status: 404,
    length: "228",
    mime: "html",
    time: "27ms",
    source: "scanner",
    state: "forwarded",
    requestHeaders: ["Host: target.mago.team", "Accept: text/html"],
    responseHeaders: ["Content-Type: text/html"],
    requestBody: "",
    responseBody: "Not found",
  },
  {
    id: "req-006",
    method: "PUT",
    host: "api.mago.team",
    path: "/v2/profile",
    status: 500,
    length: "1.2k",
    mime: "json",
    time: "310ms",
    source: "fuzzer",
    state: "forwarded",
    requestHeaders: ["Host: api.mago.team", "Content-Type: application/json"],
    responseHeaders: ["Content-Type: application/json"],
    requestBody: '{"bio":"REDACTED"}',
    responseBody: '{"error":"upstream_failure"}',
  },
  {
    id: "req-007",
    method: "GET",
    host: "target.mago.team",
    path: "/robots.txt",
    status: 200,
    length: "92",
    mime: "text",
    time: "11ms",
    source: "crawler",
    state: "forwarded",
    requestHeaders: ["Host: target.mago.team"],
    responseHeaders: ["Content-Type: text/plain"],
    requestBody: "",
    responseBody: "User-agent: *\nDisallow: /internal",
  },
  {
    id: "req-008",
    method: "GET",
    host: "target.mago.team",
    path: "/internal/debug",
    status: 502,
    length: "416",
    mime: "html",
    time: "204ms",
    source: "scanner",
    state: "pending",
    requestHeaders: ["Host: target.mago.team", "Accept: text/html"],
    responseHeaders: ["Content-Type: text/html"],
    requestBody: "",
    responseBody: "Bad gateway",
  },
]

const findings: readonly WebSecFinding[] = [
  { id: "F-001", severity: "critical", title: "SQL injection", path: "/api/v1/search", tool: "sqlmap" },
  { id: "F-002", severity: "high", title: "Reflected XSS", path: "/search?q=", tool: "nuclei" },
  { id: "F-003", severity: "medium", title: "Directory listing", path: "/static/", tool: "ffuf" },
  { id: "F-004", severity: "low", title: "Missing cache header", path: "/api/v1/session", tool: "web-probe" },
  { id: "F-005", severity: "info", title: "Version disclosure", path: "/static/app.js", tool: "js-secrets" },
]

const payloads: readonly string[] = ["' OR 1=1--", "<script>alert(1)</script>", "../etc/passwd", "{{7*7}}", "%00", "admin'--"]

export default {
  title: "MAGO KIT/WebSec",
  id: "mago-kit-websec",
  parameters: { layout: "fullscreen" },
  args: { screen: "history" },
  argTypes: {
    screen: {
      control: "select",
      options: ["intercept", "history", "repeater", "sitemap", "scanner", "fuzzer"] satisfies WebSecScreen[],
    },
  },
  render: (args: { screen: WebSecScreen }) => {
    const [decision, setDecision] = createSignal<string>()
    const [captureUrl, setCaptureUrl] = createSignal("")

    return (
      <div style={{ height: "720px" }}>
        <style>{webSecStyles}</style>
        <WebSecWorkbench
          t={t}
          requests={requests}
          findings={findings}
          payloads={payloads}
          screen={args.screen}
          decision={decision()}
          captureUrl={captureUrl()}
          captureDecision="ALLOWED"
          onCaptureUrlChange={setCaptureUrl}
          onCapture={() => setDecision("ALLOWED")}
          onForward={() => setDecision("ALLOWED")}
          onDrop={() => setDecision("DROPPED")}
          onReplay={() => setDecision("ALLOWED")}
        />
      </div>
    )
  },
}

/** HttpHistory — documented for Open MAGO Kit API/type reference. */
export const HttpHistory = { args: { screen: "history" } }

/** InterceptQueue — documented for Open MAGO Kit API/type reference. */
export const InterceptQueue = { args: { screen: "intercept" } }

/** Repeater — documented for Open MAGO Kit API/type reference. */
export const Repeater = { args: { screen: "repeater" } }

/** SiteMap — documented for Open MAGO Kit API/type reference. */
export const SiteMap = { args: { screen: "sitemap" } }

/** Scanner — documented for Open MAGO Kit API/type reference. */
export const Scanner = { args: { screen: "scanner" } }

/** Fuzzer — documented for Open MAGO Kit API/type reference. */
export const Fuzzer = { args: { screen: "fuzzer" } }
