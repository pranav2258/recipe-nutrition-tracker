import { redirect } from "next/navigation";
import { getSessionFromCookies } from "@/lib/auth";
import { prisma } from "@/lib/db";
import MealPlanForm from "./mealplan-form";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default async function MealPlanPage() {
  const session = await getSessionFromCookies();
  if (!session) redirect("/login");

  const [recipes, entries] = await Promise.all([
    prisma.recipe.findMany({ where: { userId: session.userId }, orderBy: { title: "asc" } }),
    prisma.mealPlanEntry.findMany({
      where: { userId: session.userId },
      include: { recipe: true },
    }),
  ]);

  return (
    <div className="container">
      <p className="eyebrow">Recipe Nutrition Tracker</p>
      <h1>Meal plan</h1>
      <div className="nav">
        <a href="/dashboard">Back to recipes</a>
      </div>

      {recipes.length === 0 ? (
        <div className="card" data-testid="mealplan-empty">
          <p>Add a recipe first, then come back here to plan your week.</p>
        </div>
      ) : (
        <MealPlanForm recipes={recipes} days={DAYS} />
      )}

      <div data-testid="mealplan-list">
        {DAYS.map((day) => {
          const entry = entries.find((e) => e.day === day);
          return (
            <div className="card" key={day} data-testid={`mealplan-day-${day}`}>
              <strong>{day}</strong>: {entry ? entry.recipe.title : "—"}
            </div>
          );
        })}
      </div>
    </div>
  );
}
