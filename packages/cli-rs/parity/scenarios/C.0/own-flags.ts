/**
 * @file packages/cli-rs/parity/scenarios/C.0/own-flags.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// opencode-native's own root flag, `--no-plugins`, which the TypeScript CLI does not have
// (`parity/deviations/D01-no-plugins.md`): each shell's script names it on lines of its own, which the first mask
// takes out of both sides before they are compared. Bash also declares a "used" variable for each root flag, and the
// flag is the root's seventh: the second mask drops `_used_6` where it ends a declaration, on both sides alike. Every
// other line keeps its place and numbering.
/** ownFlags — documented for Open MAGO Kit API/type reference. */
export const ownFlags = [
  { pattern: /^.*\bno-plugins\b.*\n/gm, replacement: "" },
  { pattern: / _used_6=""$/gm, replacement: "" },
]
