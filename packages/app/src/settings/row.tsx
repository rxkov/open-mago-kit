/**
 * @file packages/app/src/settings/row.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { Component, JSX } from "solid-js"
import "@/settings/settings.css"

/** SettingsRowProps — documented for Open MAGO Kit API/type reference. */
export interface SettingsRowProps {
  title: string | JSX.Element
  description: string | JSX.Element
  children: JSX.Element
  align?: "start"
}

/** SettingsRow — documented for Open MAGO Kit API/type reference. */
export const SettingsRow: Component<SettingsRowProps> = (props) => {
  return (
    <div data-component="settings-row" data-align={props.align}>
      <div data-slot="settings-row-copy">
        <div data-slot="settings-row-title">{props.title}</div>
        <div data-slot="settings-row-description">{props.description}</div>
      </div>
      <div data-slot="settings-row-control">{props.children}</div>
    </div>
  )
}
