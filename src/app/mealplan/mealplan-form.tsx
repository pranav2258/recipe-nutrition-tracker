"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

interface Recipe {
  id: string;
  title: string;
}

export default function MealPlanForm({ recipes, days }: { recipes: Recipe[]; days: string[] }) {
  const router = useRouter();
  const [day, setDay] = useState(days[0]);
  const [recipeId, setRecipeId] = useState(recipes[0]?.id ?? "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/mealplan", {
      method: "POST",
credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ day, recipeId }),
    });

    setLoading(false);

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setError(body.error || "Could not update meal plan");
      return;
    }

    router.refresh();
  }

  return (
    <div className="card">
      <form onSubmit={handleSubmit} data-testid="mealplan-form">
        <label htmlFor="day">Day</label>
        <select id="day" data-testid="mealplan-day" value={day} onChange={(e) => setDay(e.target.value)}>
          {days.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <label htmlFor="recipe">Recipe</label>
        <select
          id="recipe"
          data-testid="mealplan-recipe"
          value={recipeId}
          onChange={(e) => setRecipeId(e.target.value)}
        >
          {recipes.map((r) => (
            <option key={r.id} value={r.id}>
              {r.title}
            </option>
          ))}
        </select>

        {error && (
          <p className="error" data-testid="mealplan-error">
            {error}
          </p>
        )}

        <button type="submit" data-testid="mealplan-submit" disabled={loading}>
          {loading ? "Saving..." : "Assign recipe"}
        </button>
      </form>
    </div>
  );
}
