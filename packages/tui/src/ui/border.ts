/**
 * @file packages/tui/src/ui/border.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export const EmptyBorder = {
  topLeft: "",
  bottomLeft: "",
  vertical: "",
  topRight: "",
  bottomRight: "",
  horizontal: " ",
  bottomT: "",
  topT: "",
  cross: "",
  leftT: "",
  rightT: "",
}

/** SplitBorder — documented for Open MAGO Kit API/type reference. */
export const SplitBorder = {
  border: ["left" as const, "right" as const],
  customBorderChars: {
    ...EmptyBorder,
    vertical: "┃",
  },
}
