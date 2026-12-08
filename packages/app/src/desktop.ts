/**
 * @file packages/app/src/desktop.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export { AppBaseProviders, AppInterface, preloadRoute } from "./app"

/** export — documented for Open MAGO Kit API/type reference. */
export { useCommand } from "./shell/commands/command"

/** LayoutRoute — documented for Open MAGO Kit API/type reference. */
export { currentRoute, type LayoutRoute, useCurrentRoute } from "./shell/state/layout"

/** Locale — documented for Open MAGO Kit API/type reference. */
export { loadLocaleDict, normalizeLocale, type Locale, useLanguage } from "./runtime/i18n/language"

/** FatalRendererErrorLog — documented for Open MAGO Kit API/type reference. */
export { type FatalRendererErrorLog, type Platform, PlatformProvider } from "./runtime/platform/platform"

/** export — documented for Open MAGO Kit API/type reference. */
export { ServerConnection, useServers } from "./runtime/server/registry"

/** export — documented for Open MAGO Kit API/type reference. */
export { useGlobal } from "./runtime/server/runtime"

/** export — documented for Open MAGO Kit API/type reference. */
export { useTabs } from "./shell/tabs/tabs"

/** WindowTabActivity — documented for Open MAGO Kit API/type reference. */
export { useWindowTabActivity, type WindowTabActivity } from "./shell/layout/project-avatar-state"

/** export — documented for Open MAGO Kit API/type reference. */
export { createDraftStore } from "./runtime/persistence/drafts"

/** NamespaceStorage — documented for Open MAGO Kit API/type reference. */
export { createNamespaceStorage, type NamespaceStorage } from "./runtime/persistence/namespace"

/** export — documented for Open MAGO Kit API/type reference. */
export { flushPersisted } from "./runtime/persistence/persist"

/** export — documented for Open MAGO Kit API/type reference. */
export { usePluginServers } from "./runtime/plugin/servers"
