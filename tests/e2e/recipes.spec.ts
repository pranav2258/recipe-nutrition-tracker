import { test, expect } from "@playwright/test";
import { signUpViaUi } from "../utils";

test.describe("Recipe creation", () => {
  test.beforeEach(async ({ page }) => {
    await signUpViaUi(page);
  });

  test("creating a recipe computes and persists a nutrition breakdown", async ({ page }) => {
    await page.getByTestId("nav-new-recipe").click();
    await page.waitForURL("**/recipes/new");

    await page.getByTestId("recipe-title").fill("Grilled Chicken & Rice");
    await page.getByTestId("ingredient-name-0").fill("chicken breast");
    await page.getByTestId("ingredient-grams-0").fill("200");

    await page.getByTestId("add-ingredient").click();
    await page.getByTestId("ingredient-name-1").fill("rice");
    await page.getByTestId("ingredient-grams-1").fill("150");

    await page.getByTestId("recipe-submit").click();
    await page.waitForURL("**/dashboard");

    // Frontend -> API -> DB -> back to frontend: the card reflects computed totals.
    const card = page.getByTestId("recipe-card").first();
    await expect(card).toContainText("Grilled Chicken & Rice");

    // 200g chicken breast (165 kcal/100g) + 150g rice (130 kcal/100g) = 525 kcal
    await expect(card).toContainText("525");

    // Reload from a fresh navigation to confirm it was actually persisted, not just local state.
    await page.reload();
    await expect(page.getByTestId("recipe-card").first()).toContainText("525");
  });

  test("can add multiple ingredient rows and remove one", async ({ page }) => {
    await page.getByTestId("nav-new-recipe").click();
    await page.waitForURL("**/recipes/new");

    await page.getByTestId("recipe-title").fill("Egg and Spinach Scramble");
    await page.getByTestId("ingredient-name-0").fill("egg");
    await page.getByTestId("ingredient-grams-0").fill("100");

    await page.getByTestId("add-ingredient").click();
    await page.getByTestId("ingredient-name-1").fill("placeholder to remove");
    await page.getByTestId("ingredient-grams-1").fill("50");
    await page.getByTestId("ingredient-remove-1").click();

    await page.getByTestId("add-ingredient").click();
    await page.getByTestId("ingredient-name-1").fill("spinach");
    await page.getByTestId("ingredient-grams-1").fill("80");

    await page.getByTestId("recipe-submit").click();
    await page.waitForURL("**/dashboard");

    await expect(page.getByTestId("recipe-card").first()).toContainText("Egg and Spinach Scramble");
  });

  test("dashboard lists most recently created recipe first", async ({ page }) => {
    await page.getByTestId("nav-new-recipe").click();
    await page.waitForURL("**/recipes/new");
    await page.getByTestId("recipe-title").fill("First Recipe");
    await page.getByTestId("ingredient-name-0").fill("rice");
    await page.getByTestId("ingredient-grams-0").fill("100");
    await page.getByTestId("recipe-submit").click();
    await page.waitForURL("**/dashboard");

    await page.getByTestId("nav-new-recipe").click();
    await page.waitForURL("**/recipes/new");
    await page.getByTestId("recipe-title").fill("Second Recipe");
    await page.getByTestId("ingredient-name-0").fill("tomato");
    await page.getByTestId("ingredient-grams-0").fill("100");
    await page.getByTestId("recipe-submit").click();
    await page.waitForURL("**/dashboard");

    const cards = page.getByTestId("recipe-card");
    await expect(cards.first()).toContainText("Second Recipe");
  });
});
