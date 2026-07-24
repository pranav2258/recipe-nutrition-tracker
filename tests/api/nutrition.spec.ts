import { test, expect } from "@playwright/test";

test.describe("POST /api/nutrition", () => {
  test("computes correct totals for known ingredients", async ({ request }) => {
    const res = await request.post("/api/nutrition", {
      data: {
        ingredients: [
          { name: "chicken breast", grams: 200 },
          { name: "rice", grams: 150 },
        ],
      },
    });

    expect(res.status()).toBe(200);
    const body = await res.json();

    // chicken breast: 165 kcal/100g * 2 = 330; rice: 130 kcal/100g * 1.5 = 195 -> 525
    expect(body.calories).toBeCloseTo(525, 0);
    expect(body.unresolved).toEqual([]);
  });

  test("scales linearly with gram quantity", async ({ request }) => {
    const res50 = await request.post("/api/nutrition", {
      data: { ingredients: [{ name: "egg", grams: 50 }] },
    });
    const res100 = await request.post("/api/nutrition", {
      data: { ingredients: [{ name: "egg", grams: 100 }] },
    });

    const body50 = await res50.json();
    const body100 = await res100.json();

    expect(body100.calories).toBeCloseTo(body50.calories * 2, 0);
  });

  test("reports unresolved ingredients it doesn't recognize", async ({ request }) => {
    const res = await request.post("/api/nutrition", {
      data: { ingredients: [{ name: "unobtainium powder", grams: 100 }] },
    });

    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.unresolved).toContain("unobtainium powder");
    expect(body.calories).toBe(0);
  });

  test("rejects a request with no ingredients (400)", async ({ request }) => {
    const res = await request.post("/api/nutrition", { data: { ingredients: [] } });
    expect(res.status()).toBe(400);
  });

  test("rejects a malformed body (400)", async ({ request }) => {
    const res = await request.post("/api/nutrition", { data: {} });
    expect(res.status()).toBe(400);
  });
});
