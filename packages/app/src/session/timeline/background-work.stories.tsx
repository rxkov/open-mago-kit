/**
 * @file packages/app/src/session/timeline/background-work.stories.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { BackgroundMoveHint } from "./message-timeline"

export default {
  title: "MAGO KIT/Session/Background work",
  id: "session-background-work",
  args: { keybind: "Ctrl+B" },
  parameters: {
    docs: {
      description: {
        component: "Production controls for moving blocking work and inspecting active background tasks.",
      },
    },
  },
}

/** InlineMoveHint — documented for Open MAGO Kit API/type reference. */
export const InlineMoveHint = {
  render: (args: { keybind: string }) => (
    <div class="flex w-[696px] max-w-full flex-col items-start gap-4">
      <BackgroundMoveHint
        keybind={args.keybind
          .split("+")
          .map((key) => key.trim())
          .filter(Boolean)}
      />
    </div>
  ),
}
