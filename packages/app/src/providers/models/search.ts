/**
 * @file packages/app/src/providers/models/search.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

const normalizeModelSearch = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ")

const compactModelSearch = (value: string) => normalizeModelSearch(value).replaceAll(" ", "")

/** matchesModelSearch — documented for Open MAGO Kit API/type reference. */
export const matchesModelSearch = (query: string, values: string[]) => {
  const search = normalizeModelSearch(query)

  if (!search) return true

  const compactSearch = compactModelSearch(query)

  return values.some(
    (value) => normalizeModelSearch(value).includes(search) || compactModelSearch(value).includes(compactSearch),
  )
}
