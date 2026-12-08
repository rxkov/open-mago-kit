/**
 * @file packages/core/test/lib/session-message.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as Expected from "./session-message.js"

// Partial expected values, not input fixtures. Keep each assertion's matcher and fields explicit.
/** user — documented for Open MAGO Kit API/type reference. */
export const user = <Text>(text: Text) => ({ type: "user" as const, text })

/** text — documented for Open MAGO Kit API/type reference. */
export const text = <Text>(text: Text) => ({ type: "text" as const, text })

/** reasoning — documented for Open MAGO Kit API/type reference. */
export const reasoning = <Text>(text: Text) => ({ type: "reasoning" as const, text })

/** assistant — documented for Open MAGO Kit API/type reference. */
export const assistant = <const Fields extends object, Content>(fields: Fields, content: Content) => ({
  ...fields,
  type: "assistant" as const,
  content,
})

/** completedTool — documented for Open MAGO Kit API/type reference. */
export const completedTool = <Identity extends object, Fields extends object>(identity: Identity, fields: Fields) => ({
  ...identity,
  type: "tool" as const,
  state: { ...fields, status: "completed" as const },
})

/** failedTool — documented for Open MAGO Kit API/type reference. */
export const failedTool = <Identity extends object, Fields extends object>(identity: Identity, fields: Fields) => ({
  ...identity,
  type: "tool" as const,
  state: { ...fields, status: "error" as const },
})
