/**
 * @file packages/app/src/session/message-id-from-hash.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export const messageIdFromHash = (hash: string) => {
  const value = hash.startsWith("#") ? hash.slice(1) : hash
  const match = value.match(/^message-(.+)$/)

  if (!match) return

  return match[1]
}
