/**
 * @file packages/desktop/src/shared/window-bootstrap.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// What the main process already knows when it creates a window, handed to the renderer through the
// preload's argv so the shell can mount before the IPC port exists. Undefined means "ask over IPC".
/** WindowBootstrap — documented for Open MAGO Kit API/type reference. */
export type WindowBootstrap = {
  id: string
  firstLaunchPending?: boolean
  /** The app runs packaged (`app.isPackaged`), as plugins' `App.packaged` reports in both processes. */
  packaged?: boolean
}

const prefix = "--opencode-window="

/** windowBootstrapArgument — documented for Open MAGO Kit API/type reference. */
export function windowBootstrapArgument(bootstrap: WindowBootstrap) {
  return prefix + encodeURIComponent(JSON.stringify(bootstrap))
}

/** windowBootstrapFromArguments — documented for Open MAGO Kit API/type reference. */
export function windowBootstrapFromArguments(args: readonly string[]): WindowBootstrap {
  const value = args.find((arg) => arg.startsWith(prefix))?.slice(prefix.length)

  if (!value) throw new Error("Window bootstrap argument not found")

  return JSON.parse(decodeURIComponent(value))
}
