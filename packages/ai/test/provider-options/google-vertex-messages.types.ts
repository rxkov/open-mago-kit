/**
 * @file packages/ai/test/provider-options/google-vertex-messages.types.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { ai } from "../../src/effect.js"
import { GoogleVertexMessages } from "../../src/providers.js"

const model = GoogleVertexMessages.configure({ accessToken: "test", project: "project" }).model("claude")

ai.request({ model, prompt: "Hello", providerOptions: { effort: "medium" } })

ai.request({
  model,
  prompt: "Hello",
  // @ts-expect-error Vertex Anthropic effort must be a string.
  providerOptions: { effort: false },
})
