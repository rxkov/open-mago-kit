/**
 * @file packages/app/src/runtime/plugin/menubar-items.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { createContext, onCleanup, useContext } from "solid-js"
import { createStore, reconcile } from "solid-js/store"
import type { Bridge, BridgeMenubarItem } from "@opencode/plugin/gui/host"

/** MenubarItem contributions from main plugins, for the in-app menu on Windows and Linux. */
export function createMenubarItems(bridge: Bridge | undefined) {
  const [state, setState] = createStore<{ items: BridgeMenubarItem[] }>({ items: [] })

  if (bridge)
    onCleanup(
      bridge.on((message) => {
        if (message.type === "menubarItems") setState("items", reconcile([...message.items], { key: "id" }))
      }),
    )

  return {
    items: () => state.items,
    run: (id: string) => bridge?.runMenubarItem(id),
  }
}

const MenubarItemsContext = createContext<ReturnType<typeof createMenubarItems>>()

/** MenubarItemsProvider — documented for Open MAGO Kit API/type reference. */
export const MenubarItemsProvider = MenubarItemsContext.Provider

/** useMenubarItems — documented for Open MAGO Kit API/type reference. */
export function useMenubarItems() {
  return useContext(MenubarItemsContext)
}
