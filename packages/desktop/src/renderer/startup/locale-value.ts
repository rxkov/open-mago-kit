/**
 * @file packages/desktop/src/renderer/startup/locale-value.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export function storedLocaleValue(raw: string | null | undefined) {
  return raw?.match(/"locale"\s*:\s*"([^"]+)"/)?.[1]
}
