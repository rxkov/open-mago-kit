/**
 * @file packages/desktop/src/main/windows/scheme.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import electron, { type BrowserWindow } from "electron"
import { schemes } from "@opencode/gui-plugins/schemes"

/** rendererProtocol — documented for Open MAGO Kit API/type reference. */
export const rendererProtocol = "oc"

/** rendererHost — documented for Open MAGO Kit API/type reference. */
export const rendererHost = "renderer"

/** loadWindow — documented for Open MAGO Kit API/type reference. */
export function loadWindow(win: BrowserWindow, html: string) {
  const devUrl = process.env.ELECTRON_RENDERER_URL

  if (devUrl) {
    void win.loadURL(new URL(html, devUrl).toString())

    return
  }

  void win.loadURL(`${rendererProtocol}://${rendererHost}/${html}`)
}

/** isRendererUrl — documented for Open MAGO Kit API/type reference. */
export function isRendererUrl(value?: string, html = false) {
  if (!value || !URL.canParse(value)) return false
  const url = new URL(value)

  if (html && !url.pathname.endsWith(".html")) return false

  if (url.protocol === `${rendererProtocol}:` && url.host === rendererHost) return true
  const devUrl = process.env.ELECTRON_RENDERER_URL

  if (!devUrl || !URL.canParse(devUrl)) return false

  return url.origin === new URL(devUrl).origin
}

// Scheme privileges can only be granted before the app is ready, so the entry module calls this
// before it loads anything else.
/** registerRendererScheme — documented for Open MAGO Kit API/type reference. */
export function registerRendererScheme() {
  electron.protocol.registerSchemesAsPrivileged([
    ...schemes,
    {
      scheme: rendererProtocol,
      privileges: {
        secure: true,
        standard: true,
        supportFetchAPI: true,
        // Plugin fonts and fetched assets are cross-origin to the renderer.
        corsEnabled: true,
        stream: true,
        // Let Chromium keep V8 bytecode for the renderer bundle between launches.
        codeCache: true,
      },
    },
  ])
}
