import { EOL } from "node:os"
import { Effect, Option } from "effect"
import { errorMessage } from "../util/error"
import { readStdin } from "../util/io"

export function readInput(file: Option.Option<string>, label: string) {
  const filename = Option.getOrUndefined(file)
  if (!filename && process.stdin.isTTY) return Effect.fail(new Error(`Pipe ${label} into stdin or pass a file`))
  return Effect.tryPromise(() => (filename ? Bun.file(filename).text() : readStdin()))
}

export function reportError(error: unknown) {
  return Effect.sync(() => {
    process.stderr.write(errorMessage(error) + EOL)
    process.exitCode = 1
  })
}
