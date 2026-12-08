/**
 * @file packages/app/src/settings/list.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { Component, JSX } from "solid-js"
import "@/settings/settings.css"

/** SettingsList — documented for Open MAGO Kit API/type reference. */
export const SettingsList: Component<{ children: JSX.Element; variant?: "catalog" }> = (props) => {
  return (
    <div data-component="settings-list" data-variant={props.variant} data-focus-scope>
      {props.children}
    </div>
  )
}
