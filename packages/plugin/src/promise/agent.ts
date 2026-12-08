/**
 * @file packages/plugin/src/promise/agent.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { AgentApi } from "@opencode/client/promise/api"
import type { Agent } from "@opencode/schema/agent"
import type { Types } from "effect"
import type { Transform } from "./registration.js"

/** AgentEditor — documented for Open MAGO Kit API/type reference. */
export interface AgentEditor {
  list(): readonly Types.DeepMutable<Agent.Info>[]
  get(id: string): Types.DeepMutable<Agent.Info> | undefined
  default(id: string | undefined): void
  update(id: string, update: (agent: Types.DeepMutable<Agent.Info>) => void): void
  remove(id: string): void
}

/** AgentDomain — documented for Open MAGO Kit API/type reference. */
export interface AgentDomain extends AgentApi {
  readonly transform: Transform<AgentEditor>
  readonly reload: () => Promise<void>
}
