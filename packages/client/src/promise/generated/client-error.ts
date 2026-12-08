/**
 * @file packages/client/src/promise/generated/client-error.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export type ClientErrorReason =
  | "Transport"
  | "UnexpectedStatus"
  | "UnsupportedContentType"
  | "MalformedResponse"
  | "SseEventTooLarge"

/** ClientError — documented for Open MAGO Kit API/type reference. */
export class ClientError extends Error {
  override readonly name = "ClientError"
  constructor(
    readonly reason: ClientErrorReason,
    options?: ErrorOptions & { readonly detail?: string | null },
  ) {
    const detail = options?.detail ?? (options?.cause instanceof Error ? options.cause.message : undefined)
    super(detail ? `${reason}: ${detail}` : reason, options)
  }
}
