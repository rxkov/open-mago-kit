/**
 * @file packages/ui/src/typography/slash/slash.stories.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Slash } from "./slash"

export default {
  title: "UI/Slash",
  id: "ui-slash",
  component: Slash,
  args: { gap: 8 },
  argTypes: { gap: { control: { type: "range", min: 0, max: 24, step: 1 } } },
}

/** Paths — documented for Open MAGO Kit API/type reference. */
export const Paths = {
  render: (args: { gap: number }) => (
    <div class="flex flex-col items-start gap-4 p-6 text-[13px] leading-4 text-v2-text-text-muted">
      <span class="flex items-center">
        <span>home</span>
        <Slash gap={args.gap} />
        <span class="text-v2-text-text-base">HOME</span>
      </span>
      <span class="flex items-center">
        <span class="text-v2-text-text-faint">Anthropic</span>
        <Slash />
        <span>Claude Opus 5.5 Fast</span>
      </span>
    </div>
  ),
}
