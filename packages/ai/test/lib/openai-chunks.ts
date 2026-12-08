/**
 * @file packages/ai/test/lib/openai-chunks.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

/**
 * Shared chunk shapes for OpenAI Chat / OpenAI-compatible Chat fixture tests.
 * Multiple test files build the same `{ id, choices: [{ delta, finish_reason }], usage }`
 * envelope; consolidating here keeps tool-call event shapes consistent.
 */

const FIXTURE_ID = "chatcmpl_fixture"

/** deltaChunk — documented for Open MAGO Kit API/type reference. */
export const deltaChunk = (delta: object, finishReason: string | null = null) => ({
  id: FIXTURE_ID,
  choices: [{ delta, finish_reason: finishReason }],
  usage: null,
})

/** usageChunk — documented for Open MAGO Kit API/type reference. */
export const usageChunk = (usage: object) => ({
  id: FIXTURE_ID,
  choices: [],
  usage,
})

/** finishChunk — documented for Open MAGO Kit API/type reference. */
export const finishChunk = (reason: string) => deltaChunk({}, reason)

/** toolCallChunk — documented for Open MAGO Kit API/type reference. */
export const toolCallChunk = (id: string, name: string, args: string, index = 0) =>
  deltaChunk({
    role: "assistant",
    tool_calls: [{ index, id, function: { name, arguments: args } }],
  })
