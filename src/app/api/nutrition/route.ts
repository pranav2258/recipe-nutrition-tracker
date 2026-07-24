import { NextRequest, NextResponse } from "next/server";
import { computeNutrition } from "@/lib/nutrition";

// Standalone endpoint so the nutrition engine can be tested directly via API
// tests without needing to create a full recipe first.
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const ingredients: { name: string; grams: number }[] | undefined = body?.ingredients;

  if (!ingredients || !Array.isArray(ingredients) || ingredients.length === 0) {
    return NextResponse.json({ error: "At least one ingredient is required" }, { status: 400 });
  }

  const result = await computeNutrition(ingredients);
  return NextResponse.json(result);
}
