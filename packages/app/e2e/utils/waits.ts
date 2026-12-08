/**
 * @file packages/app/e2e/utils/waits.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { expect, type Locator, type Page } from "@playwright/test"
import { sessionHref } from "./app"

/** APP_READY_TIMEOUT — documented for Open MAGO Kit API/type reference. */
export const APP_READY_TIMEOUT = 30_000

/** expectAppVisible — documented for Open MAGO Kit API/type reference. */
export async function expectAppVisible(locator: Locator) {
  await expect(locator).toBeVisible({ timeout: APP_READY_TIMEOUT })
}

/** expectSessionTitle — documented for Open MAGO Kit API/type reference. */
export async function expectSessionTitle(page: Page, title: string) {
  if ((page.viewportSize()?.width ?? 1280) < 768) {
    const trigger = page.locator('[data-slot="mobile-tabs-trigger"]')
    await expectAppVisible(trigger)
    await expect(trigger.locator('span[dir="auto"]')).toHaveText(title, { timeout: APP_READY_TIMEOUT })

    return
  }

  await expectAppVisible(page.getByRole("heading", { name: title }))
}

/** expectSessionReady — documented for Open MAGO Kit API/type reference. */
export async function expectSessionReady(page: Page, input: { server: string; sessionID: string; title: string }) {
  await expect(page).toHaveURL(sessionHref(input.sessionID, input.server))
  await expectSessionTitle(page, input.title)
}
