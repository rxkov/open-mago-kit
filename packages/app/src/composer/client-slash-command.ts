/**
 * @file packages/app/src/composer/client-slash-command.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

type ClientSlashCommand = {
  id: string
  trigger: string
  arguments?: boolean
  type: "builtin" | "custom"
}

/** parseSlashCommand — documented for Open MAGO Kit API/type reference. */
export function parseSlashCommand(text: string) {
  if (!text.startsWith("/")) return
  const separator = text.search(/\s/)
  const name = text.slice(1, separator === -1 ? undefined : separator)

  return { name, input: separator === -1 ? "" : text.slice(separator).trim() }
}

/** parseClientSlashCommand — documented for Open MAGO Kit API/type reference. */
export function parseClientSlashCommand(options: readonly ClientSlashCommand[], text: string) {
  const command = parseSlashCommand(text)

  if (!command) return
  const option = options.find((item) => item.type === "builtin" && item.arguments && item.trigger === command.name)

  if (!option) return

  return {
    id: option.id,
    input: command.input,
  }
}
