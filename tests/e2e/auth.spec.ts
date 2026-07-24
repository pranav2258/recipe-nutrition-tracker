import { test, expect } from "@playwright/test";
import { uniqueEmail, signUpViaUi, TEST_PASSWORD } from "../utils";

test.describe("Authentication", () => {
  test("a new user can sign up and lands on the dashboard", async ({ page }) => {
    const email = uniqueEmail();
    await signUpViaUi(page, email);
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByTestId("empty-state")).toBeVisible();
  });

  test("signup rejects a duplicate email", async ({ page }) => {
    const email = uniqueEmail();
    await signUpViaUi(page, email);
    await page.getByTestId("logout-button").click();
    await page.waitForURL("**/login");

    await page.goto("/signup");
    await page.getByTestId("signup-email").fill(email);
    await page.getByTestId("signup-password").fill(TEST_PASSWORD);
    await page.getByTestId("signup-submit").click();

    await expect(page.getByTestId("signup-error")).toContainText("already exists");
  });

  test("signup rejects a short password", async ({ page }) => {
    await page.goto("/signup");
    await page.getByTestId("signup-email").fill(uniqueEmail());
    await page.getByTestId("signup-password").fill("short");
    await page.getByTestId("signup-submit").click();
    await expect(page.getByTestId("signup-error")).toContainText("at least 8 characters");
  });

  test("a returning user can log in and out", async ({ page }) => {
    const email = uniqueEmail();
    await signUpViaUi(page, email);
    await page.getByTestId("logout-button").click();
    await page.waitForURL("**/login");

    await page.getByTestId("login-email").fill(email);
    await page.getByTestId("login-password").fill(TEST_PASSWORD);
    await page.getByTestId("login-submit").click();

    await page.waitForURL("**/dashboard");
    await expect(page.getByTestId("nav-new-recipe")).toBeVisible();
  });

  test("login rejects an incorrect password", async ({ page }) => {
    const email = uniqueEmail();
    await signUpViaUi(page, email);
    await page.getByTestId("logout-button").click();
    await page.waitForURL("**/login");

    await page.getByTestId("login-email").fill(email);
    await page.getByTestId("login-password").fill("WrongPassword1");
    await page.getByTestId("login-submit").click();

    await expect(page.getByTestId("login-error")).toContainText("Invalid email or password");
  });

  test("unauthenticated users are redirected away from protected routes", async ({ page }) => {
    await page.context().clearCookies();
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);

    await page.goto("/mealplan");
    await expect(page).toHaveURL(/\/login/);

    await page.goto("/recipes/new");
    await expect(page).toHaveURL(/\/login/);
  });
});
