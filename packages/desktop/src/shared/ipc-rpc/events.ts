/**
 * @file packages/desktop/src/shared/ipc-rpc/events.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { desktopZoomLevels } from "@opencode/app/desktop-menu"
import { Schema } from "effect"
import { Rpc, RpcGroup } from "effect/rpc"
import { PluginInstalled, PluginMenubarItem, PluginPayload, PluginGuis } from "./plugins"

/** DeepLinksOpened — documented for Open MAGO Kit API/type reference. */
export class DeepLinksOpened extends Schema.TaggedClass<DeepLinksOpened>()("DeepLinksOpened", {
  attempt: Schema.Number,
  urls: Schema.Array(Schema.String),
}) {}

// A Windows toast this window posted was clicked.
/** ToastActivated — documented for Open MAGO Kit API/type reference. */
export class ToastActivated extends Schema.TaggedClass<ToastActivated>()("ToastActivated", { tag: Schema.String }) {}

/** MenuCommandTriggered — documented for Open MAGO Kit API/type reference. */
export class MenuCommandTriggered extends Schema.TaggedClass<MenuCommandTriggered>()("MenuCommandTriggered", {
  id: Schema.String,
  /** A key equivalent chose the item, rather than a click on the menu. */
  accelerator: Schema.Boolean,
}) {}

/** WindowFullscreenChanged — documented for Open MAGO Kit API/type reference. */
export class WindowFullscreenChanged extends Schema.TaggedClass<WindowFullscreenChanged>()("WindowFullscreenChanged", {
  fullscreen: Schema.Boolean,
}) {}

// The BrowserWindow's own focus: focus moving into one of its embeds keeps it.
/** WindowFocusChanged — documented for Open MAGO Kit API/type reference. */
export class WindowFocusChanged extends Schema.TaggedClass<WindowFocusChanged>()("WindowFocusChanged", {
  focused: Schema.Boolean,
}) {}

/** WindowPinchZoomChanged — documented for Open MAGO Kit API/type reference. */
export class WindowPinchZoomChanged extends Schema.TaggedClass<WindowPinchZoomChanged>()("WindowPinchZoomChanged", {
  enabled: Schema.Boolean,
}) {}

// `factor` is the window's live zoom, which a pinch can move off `level`, the saved setting.
/** WindowZoomChanged — documented for Open MAGO Kit API/type reference. */
export class WindowZoomChanged extends Schema.TaggedClass<WindowZoomChanged>()("WindowZoomChanged", {
  factor: Schema.Number,
  level: Schema.Literals(desktopZoomLevels),
}) {}

// Another window wrote to a storage namespace; recipients refresh their in-memory copy.
/** StorageChanged — documented for Open MAGO Kit API/type reference. */
export class StorageChanged extends Schema.TaggedClass<StorageChanged>()("StorageChanged", {
  name: Schema.String,
  insert: Schema.Record(Schema.String, Schema.String),
  remove: Schema.Array(Schema.String),
  revision: Schema.Number,
}) {}

// A main plugin's Ipc state for this window, already encoded with the Ipc's schema.
/** PluginState — documented for Open MAGO Kit API/type reference. */
export class PluginState extends Schema.TaggedClass<PluginState>()("PluginState", {
  ipc: Schema.String,
  state: PluginPayload,
}) {}

/** PluginEvent — documented for Open MAGO Kit API/type reference. */
export class PluginEvent extends Schema.TaggedClass<PluginEvent>()("PluginEvent", {
  ipc: Schema.String,
  name: Schema.String,
  data: PluginPayload,
}) {}

/** PluginAvailable — documented for Open MAGO Kit API/type reference. */
export class PluginAvailable extends Schema.TaggedClass<PluginAvailable>()("PluginAvailable", {
  ipc: Schema.String,
  available: Schema.Boolean,
}) {}

/** PluginsChanged — documented for Open MAGO Kit API/type reference. */
export class PluginsChanged extends Schema.TaggedClass<PluginsChanged>()("PluginsChanged", {
  list: Schema.Array(PluginInstalled),
}) {}

// The plugin GUIs main lists from the app's own server changed; windows load the new set.
/** PluginGuisChanged — documented for Open MAGO Kit API/type reference. */
export class PluginGuisChanged extends Schema.TaggedClass<PluginGuisChanged>()(
  "PluginGuisChanged",
  PluginGuis.fields,
) {}

/** PluginMenubarItemsChanged — documented for Open MAGO Kit API/type reference. */
export class PluginMenubarItemsChanged extends Schema.TaggedClass<PluginMenubarItemsChanged>()(
  "PluginMenubarItemsChanged",
  { items: Schema.Array(PluginMenubarItem) },
) {}

// Main adopted another background service origin; every window moves its sidecar requests to it.
/** SidecarChanged — documented for Open MAGO Kit API/type reference. */
export class SidecarChanged extends Schema.TaggedClass<SidecarChanged>()("SidecarChanged", {
  url: Schema.String,
}) {}

// The machine woke from sleep; every window checks its server event streams instead of waiting for them to time out.
/** SystemResumed — documented for Open MAGO Kit API/type reference. */
export class SystemResumed extends Schema.TaggedClass<SystemResumed>()("SystemResumed", {}) {}

/** DesktopEvent — documented for Open MAGO Kit API/type reference. */
export const DesktopEvent = Schema.Union([
  DeepLinksOpened,
  ToastActivated,
  SidecarChanged,
  SystemResumed,
  MenuCommandTriggered,
  WindowFullscreenChanged,
  WindowFocusChanged,
  WindowPinchZoomChanged,
  WindowZoomChanged,
  StorageChanged,
  PluginState,
  PluginEvent,
  PluginAvailable,
  PluginsChanged,
  PluginGuisChanged,
  PluginMenubarItemsChanged,
])

/** DesktopEvent — documented for Open MAGO Kit API/type reference. */
export type DesktopEvent = Schema.Schema.Type<typeof DesktopEvent>

/** DesktopEvents — documented for Open MAGO Kit API/type reference. */
export const DesktopEvents = Rpc.make("DesktopEvents", { success: DesktopEvent, stream: true })

/** EventRpcs — documented for Open MAGO Kit API/type reference. */
export const EventRpcs = RpcGroup.make(DesktopEvents)
