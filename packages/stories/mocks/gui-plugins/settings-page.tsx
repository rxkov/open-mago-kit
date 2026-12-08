/**
 * @file packages/stories/mocks/gui-plugins/settings-page.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { JSX } from "solid-js"
// Plugin settings pages render inside the app's settings panel, which brings these styles and caps the width.
import "@/settings/settings.css"

/** SettingsPanel — documented for Open MAGO Kit API/type reference. */
export function SettingsPanel(props: { children: JSX.Element }) {
  return <div class="settings-panel h-screen max-w-[800px] bg-v2-background-bg-base">{props.children}</div>
}
