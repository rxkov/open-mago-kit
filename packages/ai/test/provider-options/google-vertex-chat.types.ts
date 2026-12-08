/**
 * @file packages/ai/test/provider-options/google-vertex-chat.types.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { ai } from "../../src/effect.js"
import { GoogleVertexChat } from "../../src/providers.js"

const model = GoogleVertexChat.configure({ accessToken: "test", project: "project" }).model("gemini")

ai.request({ model, prompt: "Hello", providerOptions: { serviceTier: "priority" } })
ai.request({ model, prompt: "Hello", providerOptions: { serviceTier: "future-tier" } })
