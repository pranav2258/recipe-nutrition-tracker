import { test, expect } from "@playwright/test";
import { signUpViaUi } from "../utils";

test.describe("Validation and error states", () => {
  test.beforeEach(async ({ page }) => {
    await signUpViaUi(page);
    await page.getByTestId("nav-new-recipe").click();
    await page.waitForURL("**/recipes/new");
  });

  test("blocks submission when title is missing", async ({ page }) => {
    await page.getByTestId("ingredient-name-0").fill("rice");
    await page.getByTestId("ingredient-grams-0").fill("100");
    await page.getByTestId("recipe-submit").click();

    await expect(page.getByTestId("recipe-error")).toContainText("title is required");
    await expect(page).toHaveURL(/\/recipes\/new/);
  });

  test("blocks submission when no ingredients are provided", async ({ page }) => {
    await page.getByTestId("recipe-title").fill("Empty Bowl");
    await page.getByTestId("recipe-submit").click();

    await expect(page.getByTestId("recipe-error")).toContainText("Add at least one ingredient");
  });

  test("blocks submission when an ingredient has a zero or negative quantity", async ({ page }) => {
    await page.getByTestId("recipe-title").fill("Broken Recipe");
    await page.getByTestId("ingredient-name-0").fill("rice");
    await page.getByTestId("ingredient-grams-0").fill("0");
    await page.getByTestId("recipe-submit").click();

    await expect(page.getByTestId("recipe-error")).toContainText("greater than 0 grams");
  });
});
