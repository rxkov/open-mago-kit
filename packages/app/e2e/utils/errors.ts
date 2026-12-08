/**
 * @file packages/app/e2e/utils/errors.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { Page } from "@playwright/test"

/** trackPageErrors — documented for Open MAGO Kit API/type reference. */
export function trackPageErrors(page: Page) {
  const errors: string[] = []
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text())
  })
  page.on("pageerror", (error) => errors.push(error.stack ?? error.message))
  page.on("response", (response) => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`)
  })

  return errors
}
