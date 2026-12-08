/**
 * @file packages/session-ui/src/timeline/detail.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { SessionMessageInfo } from "@opencode/client/promise"
import { shellResultFailed } from "../message/current-tool-state"

/** timelineCategories — documented for Open MAGO Kit API/type reference. */
export const timelineCategories = ["shell", "edit", "thinking", "subagents", "notices", "tools", "commentary"] as const

/** TimelineCategory — documented for Open MAGO Kit API/type reference. */
export type TimelineCategory = (typeof timelineCategories)[number]

/** TimelinePlacement — documented for Open MAGO Kit API/type reference. */
export type TimelinePlacement = "separate" | "grouped" | "hidden"

/** TimelineExpansion — documented for Open MAGO Kit API/type reference. */
export type TimelineExpansion = "collapsed" | "expanded"

/** TimelineDetail — documented for Open MAGO Kit API/type reference. */
export type TimelineDetail = {
  shell: { placement: TimelinePlacement; details: TimelineExpansion }
  edit: { placement: TimelinePlacement; details: TimelineExpansion }
  thinking: { placement: TimelinePlacement; details: TimelineExpansion }
  subagents: { placement: TimelinePlacement }
  notices: { placement: TimelinePlacement }
  tools: { placement: TimelinePlacement }
  commentary: { placement: TimelinePlacement }
}

/** timelinePresets — documented for Open MAGO Kit API/type reference. */
export const timelinePresets = [
  {
    id: "everything",
    value: {
      shell: { placement: "separate", details: "expanded" },
      edit: { placement: "separate", details: "expanded" },
      thinking: { placement: "separate", details: "expanded" },
      subagents: { placement: "separate" },
      notices: { placement: "separate" },
      tools: { placement: "separate" },
      commentary: { placement: "separate" },
    },
  },
  {
    id: "detailed",
    value: {
      shell: { placement: "separate", details: "expanded" },
      edit: { placement: "separate", details: "expanded" },
      thinking: { placement: "grouped", details: "collapsed" },
      subagents: { placement: "separate" },
      notices: { placement: "grouped" },
      tools: { placement: "grouped" },
      commentary: { placement: "separate" },
    },
  },
  {
    id: "compact",
    value: {
      shell: { placement: "grouped", details: "collapsed" },
      edit: { placement: "grouped", details: "collapsed" },
      thinking: { placement: "grouped", details: "collapsed" },
      subagents: { placement: "separate" },
      notices: { placement: "grouped" },
      tools: { placement: "grouped" },
      commentary: { placement: "separate" },
    },
  },
  {
    id: "quiet",
    value: {
      shell: { placement: "hidden", details: "collapsed" },
      edit: { placement: "grouped", details: "collapsed" },
      thinking: { placement: "hidden", details: "collapsed" },
      subagents: { placement: "separate" },
      notices: { placement: "hidden" },
      tools: { placement: "hidden" },
      commentary: { placement: "separate" },
    },
  },
  {
    id: "text-only",
    value: {
      shell: { placement: "hidden", details: "collapsed" },
      edit: { placement: "hidden", details: "collapsed" },
      thinking: { placement: "hidden", details: "collapsed" },
      subagents: { placement: "hidden" },
      notices: { placement: "hidden" },
      tools: { placement: "hidden" },
      commentary: { placement: "separate" },
    },
  },
] as const satisfies readonly { id: string; value: TimelineDetail }[]

/** timelinePreset — documented for Open MAGO Kit API/type reference. */
export function timelinePreset(value: TimelineDetail) {
  return timelinePresets.find((preset) =>
    timelineCategories.every((category) => {
      const current = value[category]
      const expected = preset.value[category]

      return (
        current.placement === expected.placement &&
        (current.placement === "hidden" ||
          !("details" in current) ||
          ("details" in expected && current.details === expected.details))
      )
    }),
  )
}

/** timelineNoticeRequired — documented for Open MAGO Kit API/type reference. */
export function timelineNoticeRequired(message: SessionMessageInfo) {
  if (message.type === "compaction") return message.status !== "completed"

  if (message.type !== "synthetic") return false
  const metadata = message.metadata

  return (
    metadata?.state === "error" ||
    (metadata?.source === "shell" && metadata.state === "completed" && shellResultFailed(metadata))
  )
}
