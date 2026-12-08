/**
 * @file packages/ui/src/typography/wordmark/wordmark.stories.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { ComponentProps } from "solid-js"
import { Wordmark } from "./wordmark"

export default {
  title: "UI/Wordmark",
  id: "ui-wordmark",
  component: Wordmark,
  tags: ["autodocs"],
  args: { fade: false, muted: false, outline: false },
  render: (args: ComponentProps<typeof Wordmark>) => (
    <div style={{ width: "360px", color: "var(--text-base)" }}>
      <Wordmark {...args} />
    </div>
  ),
}

/** Basic — documented for Open MAGO Kit API/type reference. */
export const Basic = {}

/** Outline — documented for Open MAGO Kit API/type reference. */
export const Outline = { args: { outline: true, muted: false, fade: false } }
