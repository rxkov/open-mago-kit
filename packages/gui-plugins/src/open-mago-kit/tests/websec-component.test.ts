/**
 * @file packages/gui-plugins/src/open-mago-kit/tests/websec-component.test.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { describe, expect, mock, test } from "bun:test"

import { createComponent } from "solid-js"
import h from "solid-js/h"
// @ts-expect-error solid-js web build has no .d.ts for dist path in this test env
import { render } from "solid-js/web/dist/web.js"
// oxlint-disable-next-line eslint/no-restricted-imports -- same-plugin test reads local i18n catalog
import en from "../i18n/en"
import type { WebSecPlural, WebSecProps, WebSecRequest, WebSecTranslate } from "../websec"

// oxlint-disable-next-line anti-slop/no-unsafe-dictionary-type -- test jsx mock accepts arbitrary props
type JsxProps = Record<string, unknown> & { children?: unknown }

// oxlint-disable-next-line anti-slop/no-unknown-parameters -- test jsx mock mirrors solid-js jsxDEV signature
function jsxDEV(type: unknown, props: JsxProps | null) {
  const attributes = { ...(props ?? {}) }
  const children = attributes.children

  delete attributes.children

  const args = Array.isArray(children) ? children : [children]
  // SAFETY: test jsx mock forwards arbitrary props/children to solid-js h().
  const element = h(type as never, attributes as never, ...(args as never[]))

  return element instanceof Function ? element() : element
}

const jsxRuntime = { Fragment: h.Fragment, jsxDEV }

mock.module("solid-js/jsx-dev-runtime", () => jsxRuntime)

mock.module("solid-js/jsx-runtime", () => jsxRuntime)

const { WebSecWorkbench } = await import("../websec")

const catalog: Readonly<Record<string, string>> = en

const t: WebSecTranslate = (key, vars) => {
  let value = catalog[key] ?? key

  for (const [name, replacement] of Object.entries(vars ?? {})) value = value.replace(`{{${name}}}`, replacement)

  return value
}

const plural: WebSecPlural = (key, count, vars) =>
  t(catalog[count === 1 ? `${key}.one` : `${key}.other`] ?? key, { ...vars, count: String(count) })

function request(overrides: Partial<WebSecRequest> = {}): WebSecRequest {
  return {
    id: "req-1",
    method: "GET",
    host: "mago.team",
    path: "/api",
    status: 200,
    length: "42",
    mime: "json",
    time: "4ms",
    source: "native",
    state: "forwarded",
    redactions: ["query_string"],
    requestHeaders: ["host: mago.team"],
    responseHeaders: ["content-type: application/json"],
    requestBody: "",
    responseBody: "{}",
    native: { recordId: "rec-1", url: "https://mago.team/api", method: "GET" },
    ...overrides,
  }
}

function mount(overrides: Partial<WebSecProps> = {}) {
  const host = document.createElement("div")

  document.body.appendChild(host)

  const mounted = render(
    () =>
      createComponent(WebSecWorkbench, {
        t,
        plural,
        availability: { status: "active" },
        requests: [],
        screen: "history",
        ...overrides,
      }),
    host,
  )

  return { unmount: mounted, container: host }
}

function at<T>(items: readonly T[], index: number): T {
  const item = items[index]

  if (!item) throw new Error(`Missing item ${index}`)

  return item
}

function query(container: HTMLElement, selector: string): HTMLElement {
  const element = container.querySelector<HTMLElement>(selector)

  if (!element) throw new Error(`Missing ${selector}`)

  return element
}

function button(container: HTMLElement, name: string): HTMLButtonElement {
  const found = Array.from(container.querySelectorAll("button")).find(
    (candidate) => candidate.textContent?.trim() === name,
  )

  if (!found || !(found instanceof HTMLButtonElement)) throw new Error(`Missing button ${name}`)

  return found
}

describe("WebSec workbench", () => {
  test("websec actions remain usable without unavailable gate", () => {

    const calls: string[] = []

    const mounted = mount({
      availability: { status: "inactive" },
      requests: [request()],
      screen: "intercept",
      captureUrl: "https://mago.team/api",
      onCapture: () => calls.push("capture"),
      onForward: () => calls.push("forward"),
      onDrop: () => calls.push("drop"),
      onReplay: () => calls.push("replay"),
    })

    expect(mounted.container.querySelector('[data-component="mk-websec-unavailable"]')).toBeNull()
    expect(button(mounted.container, "Capture live").disabled).toBe(false)
    expect(button(mounted.container, "Forward").disabled).toBe(false)
    expect(button(mounted.container, "Drop").disabled).toBe(false)

    mounted.unmount()
  })

  test("row state, provenance and redaction come from records rather than local optimism", () => {
    const mounted = mount({ requests: [request({ state: "dropped" })] })

    const row = query(mounted.container, '[data-component="mk-websec-row"]')

    expect(row.getAttribute("data-state")).toBe("dropped")
    expect(row.getAttribute("data-source")).toBe("native")
    expect(row.textContent).toContain("Dropped")
    expect(row.textContent).toContain("Native evidence rec-1")
    expect(
      query(mounted.container, '[data-component="mk-websec-detail"] [data-component="mk-websec-state"]').textContent,
    ).toBe("Dropped")
    expect(query(mounted.container, '[data-component="mk-websec-redaction"]').textContent).toContain("query_string")

    mounted.unmount()
  })

  test("fuzzer screen shows no generated status, latency or signal values", () => {
    const mounted = mount({ screen: "fuzzer", payloads: ["{{7*7}}"] })

    expect(mounted.container.textContent).toContain("No payload results recorded.")
    expect(
      query(mounted.container, '[data-component="mk-websec-matrix"]').querySelector(
        '[data-component="mk-websec-matrix-row"]',
      ),
    ).toBeNull()
    expect(mounted.container.textContent).not.toContain("403")
    expect(mounted.container.textContent).not.toContain("ms")

    mounted.unmount()
  })

  test("rows expose selection and handle Space and arrow keys without page scroll", () => {
    const mounted = mount({
      requests: [request(), request({ id: "req-2", path: "/other", state: "replayed" })],
    })

    const rows = Array.from(mounted.container.querySelectorAll<HTMLElement>('[data-component="mk-websec-row"]'))

    expect(at(rows, 0).getAttribute("aria-selected")).toBe("true")

    const space = new KeyboardEvent("keydown", { key: " ", bubbles: true, cancelable: true })
    at(rows, 1).dispatchEvent(space)

    expect(space.defaultPrevented).toBe(true)
    expect(at(rows, 1).getAttribute("aria-selected")).toBe("true")

    at(rows, 1).dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true, cancelable: true }))

    expect(at(rows, 0).getAttribute("aria-selected")).toBe("true")
    expect(document.activeElement).toBe(at(rows, 0))

    mounted.unmount()
  })

  test("empty evidence and filtered evidence show different messages", () => {
    const empty = mount({})

    expect(empty.container.textContent).toContain("No HTTP evidence yet.")

    empty.unmount()

    const filtered = mount({ requests: [request()] })
    const input = query(filtered.container, 'input[type="search"]')

    if (!(input instanceof HTMLInputElement)) throw new Error("Filter is not an input")

    input.value = "missing"
    input.dispatchEvent(new Event("input", { bubbles: true }))

    expect(filtered.container.textContent).toContain("No requests match this filter.")

    filtered.unmount()
  })
})
