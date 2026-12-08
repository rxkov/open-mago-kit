/**
 * @file packages/app/src/providers/catalog/console.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

type Provider = {
  id: string
  integrationID?: string
  name: string
}

/** consoleProviderGroup — documented for Open MAGO Kit API/type reference. */
export function consoleProviderGroup<T extends Provider>(providers: readonly T[]) {
  const root = providers.find((provider) => provider.id === "opencode" && provider.integrationID === "opencode")
  const suffix = " / OpenCode"

  if (!root?.name.endsWith(suffix)) return
  const workspace = root.name.slice(0, -suffix.length).trim()

  if (!workspace) return
  const prefix = `${workspace} / `

  return {
    root,
    workspace,
    prefix,
    providers: providers.filter(
      (provider) => provider.integrationID === "opencode" && provider.name.startsWith(prefix),
    ),
  }
}

// A signed-in Console workspace adds its own providers next to the free `opencode` catalog.
/** consoleCatalogLoaded — documented for Open MAGO Kit API/type reference. */
export function consoleCatalogLoaded(providers: readonly Provider[]) {
  return (
    consoleProviderGroup(providers) !== undefined ||
    providers.some((provider) => provider.integrationID === "opencode" && provider.id !== "opencode")
  )
}

/** consoleProviderName — documented for Open MAGO Kit API/type reference. */
export function consoleProviderName(group: { prefix: string }, name: string) {
  return name.startsWith(group.prefix) ? name.slice(group.prefix.length) : name
}
