/**
 * @file packages/ai/test/provider-options/azure.types.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { ai } from "../../src/effect.js"
import { Azure } from "../../src/providers.js"

const model = Azure.configure({ resourceName: "example" }).responses("deployment")

ai.request({ model, prompt: "Hello", providerOptions: { store: false } })

ai.request({
  model,
  prompt: "Hello",
  // @ts-expect-error Azure OpenAI store must be boolean.
  providerOptions: { store: "false" },
})
