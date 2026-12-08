/**
 * @file packages/app/src/runtime/server/global-sync/types.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type {
  Agent,
  Config,
  Path,
  Project,
  ProviderAuthResponse,
  ProviderListResponse,
  VcsInfo,
} from "@/runtime/server/types"
import type { ReferenceInfo } from "@opencode/client/promise"
import type { CommandInfo, McpResource } from "@opencode/client/promise"
import { ProjectState } from "../persistence"

/** ProjectMeta — documented for Open MAGO Kit API/type reference. */
export type ProjectMeta = NonNullable<typeof ProjectState.Type.value>

/** GlobalStore — documented for Open MAGO Kit API/type reference. */
export type GlobalStore = {
  path: Path
  project: Project[]
  provider_auth: ProviderAuthResponse
  config: Config
}

/** State — documented for Open MAGO Kit API/type reference. */
export type State = {
  agent: Agent[]
  command: CommandInfo[]
  reference: ReferenceInfo[]
  project: string
  projectMeta: ProjectMeta | undefined
  provider_ready: boolean
  provider: ProviderListResponse
  config: Config
  path: Path
  mcp_ready: boolean
  mcp_resource: {
    [key: string]: McpResource
  }
  vcs: VcsInfo | undefined
}

/** MAX_DIR_STORES — documented for Open MAGO Kit API/type reference. */
export const MAX_DIR_STORES = 30

/** DIR_IDLE_TTL_MS — documented for Open MAGO Kit API/type reference. */
export const DIR_IDLE_TTL_MS = 20 * 60 * 1000

/** SESSION_RECENT_WINDOW — documented for Open MAGO Kit API/type reference. */
export const SESSION_RECENT_WINDOW = 4 * 60 * 60 * 1000

/** SESSION_RECENT_LIMIT — documented for Open MAGO Kit API/type reference. */
export const SESSION_RECENT_LIMIT = 50
