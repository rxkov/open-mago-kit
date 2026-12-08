/**
 * @file packages/tui/test/fixture/plugin/dialog-throw/tui.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Plugin } from "@opencode/plugin/tui"

// A dialog that throws while rendering (anomalyco/opencode#61101).
export default Plugin.define({
  id: "fixture.dialog-throw",
  setup(context) {
    context.ui.dialog.show(() => {
      throw new Error("dialog exploded")
    })
  },
})
