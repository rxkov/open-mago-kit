/**
 * @file packages/plugin/src/promise/artifact.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { Artifact } from "@opencode/schema/artifact"
import type { Session } from "@opencode/schema/session"
import type { Transform } from "./registration.js"

/** ArtifactProviderCreateInput — documented for Open MAGO Kit API/type reference. */
export interface ArtifactProviderCreateInput {
  readonly id: Artifact.ID
  readonly title: string
  readonly entry: string
  readonly files: Readonly<Record<string, Uint8Array>>
  readonly sessionID?: Session.ID
}

/** ArtifactProviderUpdateInput — documented for Open MAGO Kit API/type reference. */
export interface ArtifactProviderUpdateInput {
  readonly title: string
  readonly entry: string
  readonly files: Readonly<Record<string, Uint8Array>>
  readonly sessionID?: Session.ID
}

/** ArtifactProviderResult — documented for Open MAGO Kit API/type reference. */
export interface ArtifactProviderResult {
  readonly url?: string
}

/** ArtifactProviderDefinition — documented for Open MAGO Kit API/type reference. */
export interface ArtifactProviderDefinition {
  readonly id: string
  readonly name: string
  readonly capabilities: readonly Artifact.Capability[]
  readonly prompt: string
  readonly create: (
    input: ArtifactProviderCreateInput,
    context: { readonly signal: AbortSignal },
  ) => Promise<ArtifactProviderResult>
  readonly read: (
    id: Artifact.ID,
    context: { readonly signal: AbortSignal },
  ) => Promise<Readonly<Record<string, Uint8Array>>>
  readonly update: (
    id: Artifact.ID,
    input: ArtifactProviderUpdateInput,
    context: { readonly signal: AbortSignal },
  ) => Promise<ArtifactProviderResult>
  readonly delete: (id: Artifact.ID, context: { readonly signal: AbortSignal }) => Promise<void>
}

/** ArtifactEditor — documented for Open MAGO Kit API/type reference. */
export interface ArtifactEditor {
  add(definition: ArtifactProviderDefinition): void
  remove(id: string): void
  readonly default: {
    get(): string | undefined
    set(providerID: string | undefined): void
  }
}

/** ExperimentalArtifactDomain — documented for Open MAGO Kit API/type reference. */
export interface ExperimentalArtifactDomain {
  readonly transform: Transform<ArtifactEditor>
  readonly reload: () => Promise<void>
}
