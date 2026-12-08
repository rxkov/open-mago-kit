/**
 * @file packages/ui/src/components/rolling-number.stories.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { RollingNumber } from "./rolling-number"

const defaults = { value: 9, duration: 0.375, bounce: 0 }

export default {
  title: "UI/RollingNumber",
  id: "ui-rolling-number",
  args: defaults,
  argTypes: {
    value: { control: { type: "range", min: 0, max: 120, step: 1 } },
    duration: { control: { type: "range", min: 0.1, max: 1, step: 0.025 } },
    bounce: { control: { type: "range", min: 0, max: 0.5, step: 0.05 } },
  },
  render: (args: typeof defaults) => (
    <RollingNumber class="text-2xl" value={args.value} spring={{ duration: args.duration, bounce: args.bounce }} />
  ),
}

/** SingleDigit — documented for Open MAGO Kit API/type reference. */
export const SingleDigit = {}

/** Carry — documented for Open MAGO Kit API/type reference. */
export const Carry = { args: { value: 10 } }

/** CountDown — documented for Open MAGO Kit API/type reference. */
export const CountDown = { args: { value: 8 } }
