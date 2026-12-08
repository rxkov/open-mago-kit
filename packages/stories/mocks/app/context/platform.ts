/**
 * @file packages/stories/mocks/app/context/platform.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { Platform } from "../../../../app/src/runtime/platform/platform"
import { createComponent, createContext, useContext, type ParentProps } from "solid-js"

const value: Platform = {
  platform: "web",
  openExternal() {},
  restart: async () => {},
  notify: async () => {},
  fetch: globalThis.fetch.bind(globalThis),
}

const Context = createContext<Platform>(value)

/** PlatformProvider — documented for Open MAGO Kit API/type reference. */
export function PlatformProvider(props: ParentProps<{ value: Platform }>) {
  return createComponent(Context.Provider, {
    value: props.value,
    get children() {
      return props.children
    },
  })
}

/** usePlatform — documented for Open MAGO Kit API/type reference. */
export function usePlatform() {
  return useContext(Context)
}
