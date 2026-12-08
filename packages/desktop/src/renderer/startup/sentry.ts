/**
 * @file packages/desktop/src/renderer/startup/sentry.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import pkg from "../../../package.json"

/** desktopVersion — documented for Open MAGO Kit API/type reference. */
export function desktopVersion() {
  return import.meta.env.OPENCODE_VERSION ?? pkg.version
}

/** initializeSentry — documented for Open MAGO Kit API/type reference. */
export async function initializeSentry(version: string) {
  if (!import.meta.env.VITE_SENTRY_DSN) return
  const { init } = await import("@sentry/solid")
  init({
    dsn: import.meta.env.VITE_SENTRY_DSN,
    environment: import.meta.env.VITE_SENTRY_ENVIRONMENT ?? import.meta.env.MODE,
    release: import.meta.env.VITE_SENTRY_RELEASE ?? `desktop@${version}`,
    initialScope: {
      tags: {
        platform: "desktop",
      },
    },
    integrations: (integrations) =>
      integrations.filter(
        (integration) =>
          integration.name !== "Breadcrumbs" &&
          !(
            import.meta.env.VITE_OPENCODE_CHANNEL === "prod" &&
            (integration.name === "GlobalHandlers" ||
              integration.name === "BrowserApiErrors" ||
              integration.name === "BrowserSession")
          ),
      ),
  })
}
