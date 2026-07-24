"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

interface IngredientRow {
  name: string;
  grams: string;
}

export default function NewRecipePage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [ingredients, setIngredients] = useState<IngredientRow[]>([
    { name: "", grams: "" },
  ]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function updateIngredient(index: number, field: keyof IngredientRow, value: string) {
    setIngredients((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    );
  }

  function addIngredientRow() {
    setIngredients((prev) => [...prev, { name: "", grams: "" }]);
  }

  function removeIngredientRow(index: number) {
    setIngredients((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Recipe title is required");
      return;
    }

    const cleaned = ingredients
      .filter((row) => row.name.trim())
      .map((row) => ({ name: row.name.trim(), grams: parseFloat(row.grams) || 0 }));

    if (cleaned.length === 0) {
      setError("Add at least one ingredient");
      return;
    }

    if (cleaned.some((row) => row.grams <= 0)) {
      setError("Each ingredient needs a quantity greater than 0 grams");
      return;
    }

    setLoading(true);
    const res = await fetch("/api/recipes", {
      method: "POST",
credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: title.trim(), ingredients: cleaned }),
    });
    setLoading(false);

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setError(body.error || "Could not save recipe");
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="container">
      <p className="eyebrow">Recipe Nutrition Tracker</p>
      <h1>New recipe</h1>
      <div className="card">
        <form onSubmit={handleSubmit} data-testid="recipe-form">
          <label htmlFor="title">Title</label>
          <input
            id="title"
            data-testid="recipe-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <label>Ingredients</label>
          {ingredients.map((row, i) => (
            <div key={i} style={{ display: "flex", gap: 8, marginBottom: 8 }} data-testid="ingredient-row">
              <input
                placeholder="e.g. chicken breast"
                data-testid={`ingredient-name-${i}`}
                value={row.name}
                onChange={(e) => updateIngredient(i, "name", e.target.value)}
              />
              <input
                placeholder="grams"
                type="number"
                data-testid={`ingredient-grams-${i}`}
                value={row.grams}
                onChange={(e) => updateIngredient(i, "grams", e.target.value)}
              />
              {ingredients.length > 1 && (
                <button
                  type="button"
                  className="secondary"
                  data-testid={`ingredient-remove-${i}`}
                  onClick={() => removeIngredientRow(i)}
                >
                  Remove
                </button>
              )}
            </div>
          ))}

          <button type="button" className="secondary" data-testid="add-ingredient" onClick={addIngredientRow}>
            + Add ingredient
          </button>

          {error && (
            <p className="error" data-testid="recipe-error">
              {error}
            </p>
          )}

          <br />
          <button type="submit" data-testid="recipe-submit" disabled={loading}>
            {loading ? "Calculating nutrition..." : "Save recipe"}
          </button>
        </form>
      </div>
    </div>
  );
}
