import { expect, test } from "@playwright/test"

test.describe("home", () => {
  test("shows the heading", async ({ page }) => {
    await page.goto("/")
    await expect(page.getByRole("heading", { name: "Home" })).toBeVisible()
  })
})
