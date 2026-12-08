/**
 * @file packages/core/src/filesystem/fff.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export type Result<T> = { ok: true; value: T } | { ok: false; error: string }

/** Init — documented for Open MAGO Kit API/type reference. */
export interface Init {
  basePath: string
  aiMode?: boolean
  disableMmapCache?: boolean
  disableContentIndexing?: boolean
}

/** SearchOptions — documented for Open MAGO Kit API/type reference. */
export interface SearchOptions {
  currentFile?: string
  pageIndex?: number
  pageSize?: number
}

/** File — documented for Open MAGO Kit API/type reference. */
export interface File {
  relativePath: string
}

/** Directory — documented for Open MAGO Kit API/type reference. */
export interface Directory {
  relativePath: string
}

/** Mixed — documented for Open MAGO Kit API/type reference. */
export type Mixed = { type: "file"; item: File } | { type: "directory"; item: Directory }

/** Score — documented for Open MAGO Kit API/type reference. */
export interface Score {
  total: number
}

/** Search — documented for Open MAGO Kit API/type reference. */
export interface Search {
  items: File[]
  scores: Score[]
}

/** DirSearch — documented for Open MAGO Kit API/type reference. */
export interface DirSearch {
  items: Directory[]
  scores: Score[]
}

/** MixedSearch — documented for Open MAGO Kit API/type reference. */
export interface MixedSearch {
  items: Mixed[]
  scores: Score[]
}

/** Picker — documented for Open MAGO Kit API/type reference. */
export interface Picker {
  destroy(): void
  isScanning(): boolean
  fileSearch(query: string, options?: SearchOptions): Result<Search>
  directorySearch(query: string, options?: SearchOptions): Result<DirSearch>
  mixedSearch(query: string, options?: SearchOptions): Result<MixedSearch>
}

/** Backend — documented for Open MAGO Kit API/type reference. */
export interface Backend {
  isAvailable(): boolean
  create(options: Init): Result<Picker>
}

/** bind — documented for Open MAGO Kit API/type reference. */
export function bind(backend: Backend | undefined, unavailable = "fff unavailable") {
  return {
    available: () => backend?.isAvailable() ?? false,
    create: (options: Init): Result<Picker> =>
      backend?.create(options) ?? {
        ok: false,
        error: unavailable,
      },
  }
}
