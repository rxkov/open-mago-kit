/**
 * @file packages/app/src/shell/commands/highlight-machine.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

/**
 * The preview a palette shows for its highlighted command, such as a theme. Choosing an entry commits the palette:
 * the chosen entry's preview stays, any other preview reverts, and nothing previews while the dialog closes.
 */
export type PaletteHighlightState =
  | { readonly status: "idle" }
  | { readonly status: "previewing"; readonly entryID: string }
  | { readonly status: "committed" }
  | { readonly status: "disposed" }

/** PaletteHighlightEvent — documented for Open MAGO Kit API/type reference. */
export type PaletteHighlightEvent =
  | { readonly type: "highlight.changed"; readonly entryID: string | undefined; readonly previewable: boolean }
  | { readonly type: "entry.selected"; readonly entryID: string }
  | { readonly type: "disposed" }

/** PaletteHighlightEffect — documented for Open MAGO Kit API/type reference. */
export type PaletteHighlightEffect =
  | { readonly type: "preview.apply"; readonly entryID: string }
  | { readonly type: "preview.revert" }

/** PaletteHighlightTransition — documented for Open MAGO Kit API/type reference. */
export type PaletteHighlightTransition = {
  readonly state: PaletteHighlightState
  readonly effects: readonly PaletteHighlightEffect[]
}

/** INITIAL_PALETTE_HIGHLIGHT_STATE — documented for Open MAGO Kit API/type reference. */
export const INITIAL_PALETTE_HIGHLIGHT_STATE: PaletteHighlightState = Object.freeze({ status: "idle" })

const COMMITTED: PaletteHighlightState = Object.freeze({ status: "committed" })

const DISPOSED: PaletteHighlightState = Object.freeze({ status: "disposed" })

const REVERT: readonly PaletteHighlightEffect[] = [{ type: "preview.revert" }]

/** transitionPaletteHighlight — documented for Open MAGO Kit API/type reference. */
export function transitionPaletteHighlight(
  state: PaletteHighlightState,
  event: PaletteHighlightEvent,
): PaletteHighlightTransition {
  if (state.status === "committed" || state.status === "disposed") return { state, effects: [] }
  const previewing = state.status === "previewing"

  if (event.type === "disposed") return { state: DISPOSED, effects: previewing ? REVERT : [] }

  if (event.type === "entry.selected")
    return { state: COMMITTED, effects: previewing && state.entryID !== event.entryID ? REVERT : [] }

  if (!event.entryID || !event.previewable)
    return previewing ? { state: INITIAL_PALETTE_HIGHLIGHT_STATE, effects: REVERT } : { state, effects: [] }

  if (previewing && state.entryID === event.entryID) return { state, effects: [] }

  return {
    state: { status: "previewing", entryID: event.entryID },
    effects: [...(previewing ? REVERT : []), { type: "preview.apply", entryID: event.entryID }],
  }
}
