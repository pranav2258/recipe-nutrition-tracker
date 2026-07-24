import { test, expect } from "@playwright/test";
import { signUpViaUi } from "../utils";

async function createRecipe(page: import("@playwright/test").Page, title: string) {
  await page.getByTestId("nav-new-recipe").click();
  await page.waitForURL("**/recipes/new");
  await page.getByTestId("recipe-title").fill(title);
  await page.getByTestId("ingredient-name-0").fill("rice");
  await page.getByTestId("ingredient-grams-0").fill("100");
  await page.getByTestId("recipe-submit").click();
  await page.waitForURL("**/dashboard");
}

test.describe("Meal planning", () => {
  test.beforeEach(async ({ page }) => {
    await signUpViaUi(page);
  });

  test("shows an empty prompt until a recipe exists", async ({ page }) => {
    await page.getByTestId("nav-mealplan").click();
    await page.waitForURL("**/mealplan");
    await expect(page.getByTestId("mealplan-empty")).toBeVisible();
  });

  test("assigns a recipe to a day and persists across reloads", async ({ page }) => {
    await createRecipe(page, "Weeknight Rice Bowl");

    await page.getByTestId("nav-mealplan").click();
    await page.waitForURL("**/mealplan");

    await page.getByTestId("mealplan-day").selectOption("Wed");
    await page.getByTestId("mealplan-recipe").selectOption({ label: "Weeknight Rice Bowl" });
    await page.getByTestId("mealplan-submit").click();

    await expect(page.getByTestId("mealplan-day-Wed")).toContainText("Weeknight Rice Bowl");

    await page.reload();
    await expect(page.getByTestId("mealplan-day-Wed")).toContainText("Weeknight Rice Bowl");
  });

  test("reassigning the same day overwrites the previous recipe", async ({ page }) => {
    await createRecipe(page, "Recipe A");
    await createRecipe(page, "Recipe B");

    await page.getByTestId("nav-mealplan").click();
    await page.waitForURL("**/mealplan");

    await page.getByTestId("mealplan-day").selectOption("Fri");
    await page.getByTestId("mealplan-recipe").selectOption({ label: "Recipe A" });
    await page.getByTestId("mealplan-submit").click();
    await expect(page.getByTestId("mealplan-day-Fri")).toContainText("Recipe A");

    await page.getByTestId("mealplan-day").selectOption("Fri");
    await page.getByTestId("mealplan-recipe").selectOption({ label: "Recipe B" });
    await page.getByTestId("mealplan-submit").click();
    await expect(page.getByTestId("mealplan-day-Fri")).toContainText("Recipe B");
  });
});
