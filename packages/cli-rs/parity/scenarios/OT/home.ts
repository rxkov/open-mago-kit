/**
 * @file packages/cli-rs/parity/scenarios/OT/home.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// The TUI home against the fake server, as E.20/copy runs it, for the OpenTUI deviation scenarios.
const config = JSON.stringify({ experimental: { "new-designs": true }, debug: { devtools: false } })

/** home — documented for Open MAGO Kit API/type reference. */
export const home = {
  env: { OPENCODE_CLI_CONFIG_CONTENT: config },
  server: { fallback: "tui" as const },
}

/** homeMasks — documented for Open MAGO Kit API/type reference. */
export const homeMasks = [
  {
    pattern: /(<root>|\/)\S*(\s+shift\+tab agents.*)?$/,
    reason: "the prompt footer: the location (the server's default in TS, the launch directory in Rust) and E.14's hints",
  },
  { pattern: /Ask anything… ".*"$/, reason: "the placeholder example: random in TS and Rust" },
]

/** paste — documented for Open MAGO Kit API/type reference. */
export const paste = (text: string) => `\x1b[200~${text}\x1b[201~`

// SGR mouse reports, 1-based cells.
/** press — documented for Open MAGO Kit API/type reference. */
export const press = (x: number, y: number) => `\x1b[<0;${x};${y}M`
/** release — documented for Open MAGO Kit API/type reference. */
export const release = (x: number, y: number) => `\x1b[<0;${x};${y}m`
/** move — documented for Open MAGO Kit API/type reference. */
export const move = (x: number, y: number) => `\x1b[<32;${x};${y}M`
/** wheelUp — documented for Open MAGO Kit API/type reference. */
export const wheelUp = (x: number, y: number) => `\x1b[<64;${x};${y}M`
