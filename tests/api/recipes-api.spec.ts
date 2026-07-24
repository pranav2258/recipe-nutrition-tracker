import { test, expect, request } from "@playwright/test";
import { uniqueEmail, TEST_PASSWORD } from "../utils";

async function newAuthedContext(baseURL: string) {
  const context = await request.newContext({ baseURL });
  const email = uniqueEmail();
  const res = await context.post("/api/auth/signup", {
    data: { email, password: TEST_PASSWORD },
  });
  expect(res.status()).toBe(201);
  return { context, email };
}

test.describe("Recipes API", () => {
  test("rejects unauthenticated access with 401", async ({ request }) => {
    const res = await request.get("/api/recipes");
    expect(res.status()).toBe(401);
  });

  test("rejects unauthenticated recipe creation with 401", async ({ request }) => {
    const res = await request.post("/api/recipes", {
      data: { title: "Should Fail", ingredients: [{ name: "rice", grams: 100 }] },
    });
    expect(res.status()).toBe(401);
  });

  test("creates a recipe and persists it for retrieval", async ({ baseURL }) => {
    const { context } = await newAuthedContext(baseURL!);

    const createRes = await context.post("/api/recipes", {
      data: {
        title: "API Test Recipe",
        ingredients: [{ name: "salmon", grams: 100 }],
      },
    });
    expect(createRes.status()).toBe(201);
    const created = await createRes.json();
    expect(created.calories).toBeCloseTo(208, 0);

    const listRes = await context.get("/api/recipes");
    expect(listRes.status()).toBe(200);
    const list = await listRes.json();
    const found = list.some((r: { id: string }) => r.id === created.id);
    expect(found).toBe(true);

    await context.dispose();
  });

  test("rejects a recipe with an invalid ingredient quantity (boundary: 0 grams)", async ({ baseURL }) => {
    const { context } = await newAuthedContext(baseURL!);

    const res = await context.post("/api/recipes", {
      data: { title: "Zero Grams", ingredients: [{ name: "rice", grams: 0 }] },
    });
    expect(res.status()).toBe(400);

    await context.dispose();
  });

  test("rejects a recipe with a negative ingredient quantity (boundary: -1 grams)", async ({ baseURL }) => {
    const { context } = await newAuthedContext(baseURL!);

    const res = await context.post("/api/recipes", {
      data: { title: "Negative Grams", ingredients: [{ name: "rice", grams: -1 }] },
    });
    expect(res.status()).toBe(400);

    await context.dispose();
  });

  test("a user cannot read another user's recipe (row-level isolation)", async ({ baseURL }) => {
    const { context: contextA } = await newAuthedContext(baseURL!);
    const { context: contextB } = await newAuthedContext(baseURL!);

    const createRes = await contextA.post("/api/recipes", {
      data: { title: "Private to A", ingredients: [{ name: "tomato", grams: 100 }] },
    });
    const recipe = await createRes.json();

    const readAsB = await contextB.get(`/api/recipes/${recipe.id}`);
    expect(readAsB.status()).toBe(404);

    const readAsA = await contextA.get(`/api/recipes/${recipe.id}`);
    expect(readAsA.status()).toBe(200);

    await contextA.dispose();
    await contextB.dispose();
  });

  test("a user cannot delete another user's recipe", async ({ baseURL }) => {
    const { context: contextA } = await newAuthedContext(baseURL!);
    const { context: contextB } = await newAuthedContext(baseURL!);

    const createRes = await contextA.post("/api/recipes", {
      data: { title: "A's Recipe", ingredients: [{ name: "egg", grams: 100 }] },
    });
    const recipe = await createRes.json();

    const deleteAsB = await contextB.delete(`/api/recipes/${recipe.id}`);
    expect(deleteAsB.status()).toBe(404);

    await contextA.dispose();
    await contextB.dispose();
  });
});
