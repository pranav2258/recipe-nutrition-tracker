import { Page, APIRequestContext } from "@playwright/test";

export function uniqueEmail(prefix = "qa"): string {
  return `${prefix}+${Date.now()}-${Math.floor(Math.random() * 100000)}@example.com`;
}

export const TEST_PASSWORD = "Passw0rd!123";

/** Signs up a brand-new user through the real UI and lands on /dashboard. */
export async function signUpViaUi(page: Page, email = uniqueEmail()): Promise<string> {
  await page.goto("/signup");
  await page.getByTestId("signup-email").fill(email);
  await page.getByTestId("signup-password").fill(TEST_PASSWORD);
  await page.getByTestId("signup-submit").click();
  await page.waitForURL("**/dashboard");
  return email;
}

/** Creates a user directly via the API and returns storageState-compatible cookies. */
export async function signUpViaApi(
  request: APIRequestContext,
  baseURL: string,
  email = uniqueEmail()
) {
  const res = await request.post(`${baseURL}/api/auth/signup`, {
    data: { email, password: TEST_PASSWORD },
  });
  return { res, email };
}
