/**
 * @file packages/core/src/pty/pty.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export type Disp = {
  dispose(): void
}

/** Exit — documented for Open MAGO Kit API/type reference. */
export type Exit = {
  exitCode: number
  signal?: number | string
}

/** Opts — documented for Open MAGO Kit API/type reference. */
export type Opts = {
  name: string
  cols?: number
  rows?: number
  cwd?: string
  env?: Record<string, string>
}

/** Proc — documented for Open MAGO Kit API/type reference. */
export type Proc = {
  pid: number
  onData(listener: (data: string) => void): Disp
  onExit(listener: (event: Exit) => void): Disp
  write(data: string): void
  resize(cols: number, rows: number): void
  kill(signal?: string): void
}
