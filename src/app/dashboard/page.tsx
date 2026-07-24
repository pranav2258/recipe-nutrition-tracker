import { redirect } from "next/navigation";
import { getSessionFromCookies } from "@/lib/auth";
import { prisma } from "@/lib/db";
import LogoutButton from "./logout-button";

export default async function DashboardPage() {
  const session = await getSessionFromCookies();
  if (!session) redirect("/login");

  const recipes = await prisma.recipe.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="container">
      <p className="eyebrow">Recipe Nutrition Tracker</p>
      <h1>Your recipes</h1>
      <div className="nav">
        <a href="/recipes/new" data-testid="nav-new-recipe">
          + New recipe
        </a>
        <a href="/mealplan" data-testid="nav-mealplan">
          Meal plan
        </a>
        <LogoutButton />
      </div>

      {recipes.length === 0 && (
        <div className="card" data-testid="empty-state">
          <p>No recipes yet. Add your first one to see its nutrition breakdown.</p>
        </div>
      )}

      <div data-testid="recipe-list">
        {recipes.map((recipe) => (
          <div className="card" key={recipe.id} data-testid="recipe-card">
            <strong>{recipe.title}</strong>
            <div className="macro-grid">
              <div className="macro">
                <div className="val">{Math.round(recipe.calories)}</div>
                <div className="lbl">kcal</div>
              </div>
              <div className="macro">
                <div className="val">{Math.round(recipe.proteinG)}g</div>
                <div className="lbl">protein</div>
              </div>
              <div className="macro">
                <div className="val">{Math.round(recipe.carbsG)}g</div>
                <div className="lbl">carbs</div>
              </div>
              <div className="macro">
                <div className="val">{Math.round(recipe.fatG)}g</div>
                <div className="lbl">fat</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
