import { expect, test } from "@playwright/test"

test.describe("home", () => {
  test.only("focused", async ({ page }) => {
    await expect(page.getByRole("heading")).toBeVisible()
  })
})
