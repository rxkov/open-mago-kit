/**
 * @file packages/app/component-tests/components-lab.spec.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { expect, story } from "../../stories/playwright/story"

story("opens a component from the standalone catalog and previews its states", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("tree")).toBeVisible({ timeout: 30_000 })
  await page.getByRole("button", { name: /Search components/ }).click()

  const search = page.getByPlaceholder("Search components")

  await search.fill("Composer docks")
  await search.press("Enter")
  await page.getByText("Queue Three", { exact: true }).click()
  await expect(page.getByText("Rename the Alpha export", { exact: true })).toBeVisible()
})

story("edits a story's state argument from the inspector", async ({ page }) => {
  await page.goto("/?story=../../app/src/composer/composer-touch.stories.tsx")
  await page
    .getByRole("region", { name: "components-lab controls" })
    .getByRole("button", { name: "state", exact: true })
    .click()
  await page.getByRole("menuitemradio", { name: "shell", exact: true }).click()
  await expect(page.getByLabel("Composer state", { exact: true })).toHaveValue("shell")
})

story("frames every story on the MAGO KIT black palette", async ({ mount }) => {
  const root = await mount("ui-button--playground")
  const frame = root.locator("[data-mago-shell]").first()

  await expect(frame).toHaveAttribute("data-mago-panel", "")
  await expect(frame).toHaveCSS("background-color", "rgb(0, 0, 0)")
  await expect(frame).toHaveCSS("color", "rgb(232, 242, 234)")
})

story("resolves shared component surfaces to neutral MAGO KIT tokens", async ({ mount }) => {
  const buttons = await mount("ui-button--playground")
  const button = buttons.locator('[data-component="button-v2"]').first()

  await expect(button).toHaveCSS("background-color", "rgb(10, 10, 10)")
  await expect(button).toHaveCSS("color", "rgb(232, 242, 234)")
  expect(await button.evaluate((element) => getComputedStyle(element).boxShadow)).not.toContain("255, 255, 255")

  const inputs = await mount("ui-text-input--playground")
  const input = inputs.locator('[data-component="text-input-v2"]').first()

  await expect(input).toHaveCSS("background-color", "rgb(5, 5, 5)")
  expect(await input.evaluate((element) => getComputedStyle(element).boxShadow)).not.toContain("255, 255, 255")

  const diffs = await mount("current-tool-group--sticky-header", { globals: { theme: "light" } })
  const container = diffs.locator("diffs-container").first()

  await expect(container).toHaveCSS("background-color", "rgb(10, 10, 10)")
  await expect(container).toHaveCSS("color", "rgb(232, 242, 234)")
})
