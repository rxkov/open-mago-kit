/**
 * @file packages/desktop/src/main/windows/appearance.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { app, BrowserWindow, nativeImage, nativeTheme } from "electron"
import type { DesktopZoomLevel } from "@opencode/app/desktop-menu"
import type { Path } from "effect"
import { type TitlebarTheme } from "../../shared/ipc-contract"
import {
  WindowFocusChanged,
  WindowFullscreenChanged,
  WindowPinchZoomChanged,
  WindowZoomChanged,
} from "../../shared/ipc-rpc/events"
import { emitIpcEvent } from "../ipc-events"
import type { DesktopPaths } from "../paths"
import { BACKGROUND_COLOR_KEY, PINCH_ZOOM_ENABLED_KEY, ZOOM_LEVEL_KEY } from "../storage/keys"
import { getStore } from "../storage/store"
import { platformFrame, savedBackgroundColor, storedBackgroundColor, storedZoomLevel, titlebarOverlay, tone } from "./defaults"

const titlebarThemes = new WeakMap<BrowserWindow, Partial<TitlebarTheme>>()

const pinchZoomEnabled = new WeakMap<BrowserWindow, boolean>()

const maxZoomLevel = 10

const minZoomLevel = 0.2

let backgroundColor: string | undefined

/** windowAppearance — documented for Open MAGO Kit API/type reference. */
export function windowAppearance(path: Path.Path, paths: DesktopPaths.Resolved) {
  return {
    title: "Open MAGO Kit",
    icon: iconPath(path, paths),
    backgroundColor: backgroundColor ?? storedBackgroundColor(),
    ...platformFrame(tone(), storedZoomLevel()),
    webPreferences: {
      preload: paths.preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  }
}

/** setDockIcon — documented for Open MAGO Kit API/type reference. */
export function setDockIcon(path: Path.Path, paths: DesktopPaths.Resolved) {
  if (process.platform !== "darwin") return
  const icon = nativeImage.createFromPath(path.join(iconsDir(path, paths), "dock.png"))

  if (!icon.isEmpty()) app.dock?.setIcon(icon)
}

/** setBackgroundColor — documented for Open MAGO Kit API/type reference. */
export function setBackgroundColor(color: string) {
  // The renderer reports its theme background on every boot; electron-store rewrites and fsyncs the
  // settings file on each set, so only persist a change.
  if (getBackgroundColor() !== color) getStore().set(BACKGROUND_COLOR_KEY, color)
  backgroundColor = color
  BrowserWindow.getAllWindows().forEach((win) => {
    win.setBackgroundColor(color)

    if (process.platform === "darwin") win.invalidateShadow()
  })
}

/** getBackgroundColor — documented for Open MAGO Kit API/type reference. */
export function getBackgroundColor() {
  return backgroundColor ?? savedBackgroundColor()
}

/** setTitlebar — documented for Open MAGO Kit API/type reference. */
export function setTitlebar(win: BrowserWindow, theme: Partial<TitlebarTheme> = {}) {
  titlebarThemes.set(win, theme)

  // Native window controls follow nativeTheme, not the renderer theme.
  if (process.platform === "darwin" || process.platform === "win32") {
    nativeTheme.themeSource = theme.scheme ?? theme.mode ?? "system"
  }

  updateTitlebar(win)
}

/** setTrafficLightsPosition — documented for Open MAGO Kit API/type reference. */
export function setTrafficLightsPosition(win: BrowserWindow, position: { x: number; y: number }) {
  if (process.platform !== "darwin") return
  win.setWindowButtonPosition({ x: Math.round(position.x), y: Math.round(position.y) })
}

/** updateTitlebar — documented for Open MAGO Kit API/type reference. */
export function updateTitlebar(win: BrowserWindow) {
  if (process.platform !== "win32") return
  win.setTitleBarOverlay(overlay(titlebarThemes.get(win), win.webContents.getZoomFactor()))
}

/** setPinchZoomEnabled — documented for Open MAGO Kit API/type reference. */
export function setPinchZoomEnabled(enabled: boolean) {
  getStore().set(PINCH_ZOOM_ENABLED_KEY, enabled)
  BrowserWindow.getAllWindows().forEach((win) => {
    pinchZoomEnabled.set(win, enabled)
    emitIpcEvent(win.webContents, new WindowPinchZoomChanged({ enabled }))

    if (!enabled) win.webContents.setZoomFactor(storedZoomLevel())
    updateZoom(win)
  })
}

/** getPinchZoomEnabled — documented for Open MAGO Kit API/type reference. */
export function getPinchZoomEnabled() {
  return getStore().get(PINCH_ZOOM_ENABLED_KEY) === true
}

// Saves the level and applies it to every window. A pinch zooms one window without saving.
/** setZoomLevel — documented for Open MAGO Kit API/type reference. */
export function setZoomLevel(level: DesktopZoomLevel) {
  if (storedZoomLevel() !== level) getStore().set(ZOOM_LEVEL_KEY, level)
  BrowserWindow.getAllWindows().forEach((win) => {
    win.webContents.setZoomFactor(level)
    updateZoom(win)
  })
}

/** wireZoom — documented for Open MAGO Kit API/type reference. */
export function wireZoom(win: BrowserWindow) {
  pinchZoomEnabled.set(win, getPinchZoomEnabled())
  win.webContents.setZoomFactor(storedZoomLevel())
  updateTitlebar(win)
  win.webContents.on("zoom-changed", (event, direction) => {
    event.preventDefault()

    if (pinchZoomEnabled.get(win)) {
      const delta = direction === "in" ? 0.2 : -0.2
      win.webContents.setZoomFactor(clampZoom(win.webContents.getZoomFactor() + delta))
      updateZoom(win)

      return
    }

    win.webContents.setZoomFactor(storedZoomLevel())
    updateZoom(win)
  })
}

/** wireFullscreen — documented for Open MAGO Kit API/type reference. */
export function wireFullscreen(win: BrowserWindow) {
  const send = (fullscreen: boolean) => {
    if (win.isDestroyed() || win.webContents.isDestroyed()) return
    emitIpcEvent(win.webContents, new WindowFullscreenChanged({ fullscreen }))
  }

  win.on("enter-full-screen", () => send(true))
  win.on("leave-full-screen", () => send(false))
}

/** wireFocus — documented for Open MAGO Kit API/type reference. */
export function wireFocus(win: BrowserWindow) {
  const send = (focused: boolean) => {
    if (win.isDestroyed() || win.webContents.isDestroyed()) return
    emitIpcEvent(win.webContents, new WindowFocusChanged({ focused }))
  }

  win.on("focus", () => send(true))
  win.on("blur", () => send(false))
}

function iconsDir(path: Path.Path, paths: DesktopPaths.Resolved) {
  return app.isPackaged ? path.join(process.resourcesPath, "icons") : path.join(paths.developmentResourcesRoot, "icons")
}

function iconPath(path: Path.Path, paths: DesktopPaths.Resolved) {
  return path.join(iconsDir(path, paths), `icon.${process.platform === "win32" ? "ico" : "png"}`)
}

function overlay(theme: Partial<TitlebarTheme> = {}, zoom = 1) {
  return titlebarOverlay(theme.mode ?? tone(), zoom)
}

function clampZoom(value: number) {
  return Math.min(Math.max(value, minZoomLevel), maxZoomLevel)
}

function updateZoom(win: BrowserWindow) {
  updateTitlebar(win)
  emitIpcEvent(
    win.webContents,
    new WindowZoomChanged({ factor: win.webContents.getZoomFactor(), level: storedZoomLevel() }),
  )
}
