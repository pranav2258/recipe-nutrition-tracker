import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionFromCookies } from "@/lib/auth";
import { computeNutrition } from "@/lib/nutrition";

export async function GET() {
  const session = await getSessionFromCookies();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const recipes = await prisma.recipe.findMany({
    where: { userId: session.userId },
    include: { ingredients: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(recipes);
}

export async function POST(req: NextRequest) {
  const session = await getSessionFromCookies();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const title: string | undefined = body?.title?.trim();
  const ingredients: { name: string; grams: number }[] | undefined = body?.ingredients;

  if (!title) {
    return NextResponse.json({ error: "Recipe title is required" }, { status: 400 });
  }

  if (!ingredients || ingredients.length === 0) {
    return NextResponse.json({ error: "At least one ingredient is required" }, { status: 400 });
  }

  if (ingredients.some((i) => !i.name || !(i.grams > 0))) {
    return NextResponse.json(
      { error: "Each ingredient needs a name and a quantity greater than 0 grams" },
      { status: 400 }
    );
  }

  const nutrition = await computeNutrition(ingredients);

  const recipe = await prisma.recipe.create({
    data: {
      title,
      userId: session.userId,
      calories: nutrition.calories,
      proteinG: nutrition.proteinG,
      carbsG: nutrition.carbsG,
      fatG: nutrition.fatG,
      ingredients: {
        create: ingredients.map((i) => ({ name: i.name, grams: i.grams })),
      },
    },
    include: { ingredients: true },
  });

  return NextResponse.json(
    { ...recipe, unresolvedIngredients: nutrition.unresolved },
    { status: 201 }
  );
}
