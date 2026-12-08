/**
 * @file packages/plugin/src/tui/solid.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { createComponent, createContext, useContext, type JSX } from "solid-js"
import type { Context } from "./context.js"

const PluginContext = createContext<Context>()

/** PluginContextProvider — documented for Open MAGO Kit API/type reference. */
export function PluginContextProvider(props: { readonly value: Context; readonly children: JSX.Element }) {
  return createComponent(PluginContext.Provider, {
    value: props.value,
    get children() {
      return props.children
    },
  })
}

/** usePlugin — documented for Open MAGO Kit API/type reference. */
export function usePlugin() {
  const context = useContext(PluginContext)
  if (!context) throw new Error("PluginContextProvider is missing")
  return context
}
