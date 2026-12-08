/**
 * @file packages/ui/src/components/truncated-text.stories.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { TruncatedText } from "./truncated-text"

const args = { text: "Workspace tools for shared development environments", width: 216, rtl: false }

function Preview(props: typeof args) {
  return (
    <div class="grid w-96 max-w-full gap-2 text-sm">
      <div class="font-medium">Extension name</div>
      <p class="text-xs text-v2-text-text-muted">
        Hover or focus a clipped name to read it. On touch screens the name wraps.
      </p>
      <div
        dir={props.rtl ? "rtl" : undefined}
        style={{ width: `${props.width}px` }}
        class="flex max-w-full rounded-md border border-v2-border-border-base p-2"
      >
        <TruncatedText text={props.text} />
      </div>
    </div>
  )
}

export default {
  title: "UI/TruncatedText",
  id: "ui-truncated-text",
  component: Preview,
  args,
  argTypes: { width: { control: { type: "range", min: 96, max: 384, step: 8 } } },
}

/** Truncated — documented for Open MAGO Kit API/type reference. */
export const Truncated = {}

/** Fits — documented for Open MAGO Kit API/type reference. */
export const Fits = { args: { text: "Workspace tools" } }

/** Unbroken — documented for Open MAGO Kit API/type reference. */
export const Unbroken = { args: { text: "workspace-development-environment-configuration-tools", width: 136 } }

/** MixedDirection — documented for Open MAGO Kit API/type reference. */
export const MixedDirection = { args: { rtl: true, text: "أدوات المشروع — Workspace tools v2", width: 160 } }
