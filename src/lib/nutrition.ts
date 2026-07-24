export interface NutritionInfo {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export interface IngredientInput {
  name: string;
  grams: number;
}

// Fallback nutrition table: values per 100g. Used when USDA_API_KEY is unset
// or the API call fails, so tests and demos remain deterministic offline.
const FALLBACK_TABLE: Record<string, NutritionInfo> = {
  chicken breast: { calories: 165, proteinG: 31, carbsG: 0, fatG: 3.6 },
  rice: { calories: 130, proteinG: 2.7, carbsG: 28, fatG: 0.3 },
  broccoli: { calories: 34, proteinG: 2.8, carbsG: 7, fatG: 0.4 },
  olive oil: { calories: 884, proteinG: 0, carbsG: 0, fatG: 100 },
  egg: { calories: 155, proteinG: 13, carbsG: 1.1, fatG: 11 },
  spinach: { calories: 23, proteinG: 2.9, carbsG: 3.6, fatG: 0.4 },
  salmon: { calories: 208, proteinG: 20, carbsG: 0, fatG: 13 },
  pasta: { calories: 131, proteinG: 5, carbsG: 25, fatG: 1.1 },
  tomato: { calories: 18, proteinG: 0.9, carbsG: 3.9, fatG: 0.2 },
  cheese: { calories: 402, proteinG: 25, carbsG: 1.3, fatG: 33 },
};

export function lookupPer100g(ingredientName: string): NutritionInfo | null {
  const key = ingredientName.trim().toLowerCase();
  return FALLBACK_TABLE[key] ?? null;
}

async function fetchFromUsda(ingredientName: string): Promise<NutritionInfo | null> {
  const apiKey = process.env.USDA_API_KEY;
  if (!apiKey) return null;

  try {
    const searchRes = await fetch(
      `https://api.nal.usda.gov/fdc/v1/foods/search?query=${encodeURIComponent(
        ingredientName
      )}&pageSize=1&api_key=${apiKey}`
    );
    if (!searchRes.ok) return null;
    const data = await searchRes.json();
    const food = data.foods?.[0];
    if (!food) return null;

    const nutrients: Record<string, number> = {};
    for (const n of food.foodNutrients ?? []) {
      nutrients[n.nutrientName] = n.value;
    }

    return {
      calories: nutrients["Energy"] ?? 0,
      proteinG: nutrients["Protein"] ?? 0,
      carbsG: nutrients["Carbohydrate, by difference"] ?? 0,
      fatG: nutrients["Total lipid (fat)"] ?? 0,
    };
  } catch {
    return null;
  }
}

/**
 * Computes total nutrition for a list of ingredients (each with grams).
 * Tries the USDA API first when a key is configured, falling back to the
 * local table so results are always returned deterministically in CI/tests.
 */
export async function computeNutrition(
  ingredients: IngredientInput[]
): Promise<NutritionInfo & { unresolved: string[] }> {
  const totals: NutritionInfo = { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 };
  const unresolved: string[] = [];

  for (const ingredient of ingredients) {
    if (!ingredient.name || ingredient.grams <= 0) {
      unresolved.push(ingredient.name || "(unnamed)");
      continue;
    }

    let per100g = await fetchFromUsda(ingredient.name);
    if (!per100g) per100g = lookupPer100g(ingredient.name);

    if (!per100g) {
      unresolved.push(ingredient.name);
      continue;
    }

    const factor = ingredient.grams / 100;
    totals.calories += per100g.calories * factor;
    totals.proteinG += per100g.proteinG * factor;
    totals.carbsG += per100g.carbsG * factor;
    totals.fatG += per100g.fatG * factor;
  }

  return {
    calories: Math.round(totals.calories * 10) / 10,
    proteinG: Math.round(totals.proteinG * 10) / 10,
    carbsG: Math.round(totals.carbsG * 10) / 10,
    fatG: Math.round(totals.fatG * 10) / 10,
    unresolved,
  };
}
