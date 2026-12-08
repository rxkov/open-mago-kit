/**
 * @file services/site/src/lib/resource.node.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// `vite dev`'s stand-in for resource.cloudflare.ts: the same shape, read from process.env
// (STAGE and any secrets you export), waitUntil that just awaits, and no assets binding (the dev
// server serves built files itself).
/** Resources — documented for Open MAGO Kit API/type reference. */
export type Resources = { App: { stage: "production" | "dev" } } & Record<string, { value: string }>

/** AssetsBinding — documented for Open MAGO Kit API/type reference. */
export type AssetsBinding = { fetch(request: Request): Promise<Response> }

/** waitUntil — documented for Open MAGO Kit API/type reference. */
export const waitUntil = async (promise: Promise<unknown>) => {
  await promise
}

/** Resource — documented for Open MAGO Kit API/type reference. */
export const Resource = new Proxy({} as Resources, {
  get(_target, name: string) {
    if (name === "App") return { stage: process.env.STAGE === "production" ? "production" : "dev" }
    const value = process.env[name]
    if (!value) throw new Error(`"${name}" is not set in the environment`)
    return { value }
  },
})

/** assets — documented for Open MAGO Kit API/type reference. */
export function assets(): AssetsBinding | undefined {
  return undefined
}
