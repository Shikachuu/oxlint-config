import { expect, test } from "@playwright/test"

test.describe("home", () => {
  test("waits", async ({ page }) => {
    await page.waitForTimeout(1000)
    await expect(page.getByRole("heading")).toBeVisible()
  })
})
