/**
 * @file packages/desktop/src/renderer/window/route-storage.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export function getLastActiveUrl(windowID: string) {
  if (typeof localStorage !== "object") return "/"

  try {
    return acceptedLastActiveUrl(localStorage.getItem(windowLastActiveUrlKey(windowID)))
  } catch {
    return "/"
  }
}

/** setLastActiveUrl — documented for Open MAGO Kit API/type reference. */
export function setLastActiveUrl(windowID: string, value: string) {
  if (typeof localStorage !== "object") return

  try {
    localStorage.setItem(windowLastActiveUrlKey(windowID), value)
  } catch {}
}

/** acceptedLastActiveUrl — documented for Open MAGO Kit API/type reference. */
export function acceptedLastActiveUrl(value: string | null | undefined) {
  if (value === "/") return value
  const path = value?.split(/[?#]/, 1)[0]

  if (path === "/settings") return value ?? "/"

  if (path === "/new-session") return value ?? "/"

  if (/^\/server\/[^/]+\/session\/[^/]+$/.test(path ?? "")) return value ?? "/"

  return "/"
}

function windowLastActiveUrlKey(windowID: string) {
  return `opencode.desktop.window.${windowID}.last-active-url`
}
