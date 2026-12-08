/**
 * @file packages/cli/test/acp/select-options.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { SessionConfigOption } from "@agentclientprotocol/sdk"

/** currentValue — documented for Open MAGO Kit API/type reference. */
export function currentValue(
  result: { readonly configOptions?: readonly SessionConfigOption[] | null } | undefined,
  id: string,
) {
  return result?.configOptions?.find((option) => option.id === id)?.currentValue
}
