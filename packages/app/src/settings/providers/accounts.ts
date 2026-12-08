/**
 * @file packages/app/src/settings/providers/accounts.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { ConnectionInfo, IntegrationInfo } from "@opencode/client/promise"

/** ProviderAccount — documented for Open MAGO Kit API/type reference. */
export type ProviderAccount = Extract<ConnectionInfo, { type: "credential" }>

/** providerAccounts — documented for Open MAGO Kit API/type reference. */
export function providerAccounts(integration: IntegrationInfo | undefined) {
  return integration?.connections.filter((connection): connection is ProviderAccount => connection.type === "credential") ?? []
}

/** activeProviderAccount — documented for Open MAGO Kit API/type reference. */
export function activeProviderAccount(integration: IntegrationInfo | undefined) {
  return providerAccounts(integration)[0]
}
