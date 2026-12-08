/**
 * @file packages/stories/mocks/app/context/location.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { createComponent, createContext, useContext, type ParentProps } from "solid-js"

type WorkspaceLocation = {
  directory: string
  ref: { directory: string }
  current: undefined
  error: undefined
  event: {
    on: () => () => undefined
    listen: () => () => undefined
  }
}

function makeLocation(directory: string): WorkspaceLocation {
  return {
    directory,
    ref: { directory },
    current: undefined,
    error: undefined,
    event: {
      on: () => () => undefined,
      listen: () => () => undefined,
    },
  }
}

const defaultLocation = makeLocation("/tmp/story")

const LocationContext = createContext<() => WorkspaceLocation>()

/** useWorkspaceLocation — documented for Open MAGO Kit API/type reference. */
export function useWorkspaceLocation() {
  return useContext(LocationContext) ?? (() => defaultLocation)
}

/** LocationProvider — documented for Open MAGO Kit API/type reference. */
export function LocationProvider(props: ParentProps<{ directory?: string }>) {
  const accessor = () => (props.directory ? makeLocation(props.directory) : defaultLocation)

  return createComponent(LocationContext.Provider, {
    value: accessor,
    get children() {
      return props.children
    },
  })
}
