import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionFromCookies } from "@/lib/auth";

const VALID_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export async function GET() {
  const session = await getSessionFromCookies();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const entries = await prisma.mealPlanEntry.findMany({
    where: { userId: session.userId },
    include: { recipe: true },
  });

  return NextResponse.json(entries);
}

export async function POST(req: NextRequest) {
  const session = await getSessionFromCookies();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const day: string | undefined = body?.day;
  const recipeId: string | undefined = body?.recipeId;

  if (!day || !VALID_DAYS.includes(day)) {
    return NextResponse.json({ error: "Day must be one of " + VALID_DAYS.join(", ") }, { status: 400 });
  }

  if (!recipeId) {
    return NextResponse.json({ error: "recipeId is required" }, { status: 400 });
  }

  const recipe = await prisma.recipe.findUnique({ where: { id: recipeId } });
  if (!recipe || recipe.userId !== session.userId) {
    return NextResponse.json({ error: "Recipe not found" }, { status: 404 });
  }

  const existing = await prisma.mealPlanEntry.findFirst({
    where: { userId: session.userId, day },
  });

  const entry = existing
    ? await prisma.mealPlanEntry.update({ where: { id: existing.id }, data: { recipeId } })
    : await prisma.mealPlanEntry.create({ data: { userId: session.userId, day, recipeId } });

  return NextResponse.json(entry, { status: existing ? 200 : 201 });
}
