/**
 * @file packages/app/src/shell/mobile-drawer.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import Drawer from "@corvu/drawer"
import type { ParentProps } from "solid-js"
import { useLanguage } from "@/runtime/i18n/language"
import "./mobile-drawer.css"

/** MobileDrawer — documented for Open MAGO Kit API/type reference. */
export function MobileDrawer(
  props: ParentProps<{
    open: boolean
    onOpenChange: (open: boolean) => void
    onContentPresentChange?: (present: boolean) => void
    initialFocus?: () => HTMLElement | undefined
    returnFocus?: () => HTMLElement | undefined
    onFinalFocus?: (event: Event) => void
    closeOnOutsideFocus?: boolean
  }>,
) {
  return (
    <Drawer
      open={props.open}
      onOpenChange={props.onOpenChange}
      onContentPresentChange={props.onContentPresentChange}
      side="bottom"
      initialFocusEl={props.initialFocus?.()}
      finalFocusEl={props.returnFocus?.()}
      onFinalFocus={props.onFinalFocus}
      closeOnOutsideFocus={props.closeOnOutsideFocus}
    >
      {props.children}
    </Drawer>
  )
}

/** MobileDrawerTrigger — documented for Open MAGO Kit API/type reference. */
export const MobileDrawerTrigger = Drawer.Trigger

/** MobileDrawerContent — documented for Open MAGO Kit API/type reference. */
export function MobileDrawerContent(props: ParentProps) {
  const language = useLanguage()

  return (
    <Drawer.Portal forceMount>
      <Drawer.Overlay data-slot="mobile-drawer-overlay" />
      <Drawer.Content forceMount data-slot="mobile-drawer-content" dir={language.direction()}>
        <div data-slot="mobile-drawer-handle" aria-hidden="true">
          <span />
        </div>
        {props.children}
      </Drawer.Content>
    </Drawer.Portal>
  )
}

/** MobileDrawerLabel — documented for Open MAGO Kit API/type reference. */
export const MobileDrawerLabel = Drawer.Label

/** MobileDrawerClose — documented for Open MAGO Kit API/type reference. */
export const MobileDrawerClose = Drawer.Close
