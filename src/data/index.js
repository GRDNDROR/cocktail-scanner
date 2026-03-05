// ─── Unified Cocktail Database Index ───
// Merges the original 85 cocktails with expanded competition, beginner, and advanced cocktails

import { cocktailDatabase, findMatchingCocktails, findAlmostThere, getAllCategories } from './cocktailDatabase';
import { competitionCocktails, beginnerCocktails, advancedCocktails } from './expandedCocktails';
import { diyRecipes, getDiyRecipeById, getDiyRecipesByCategory, getDiyRecipesForCocktail } from './diyRecipes';

// Merge all cocktails into one unified database
export const fullCocktailDatabase = [
  ...cocktailDatabase,
  ...competitionCocktails,
  ...beginnerCocktails,
  ...advancedCocktails,
];

// Re-export everything
export {
  cocktailDatabase,
  competitionCocktails,
  beginnerCocktails,
  advancedCocktails,
  diyRecipes,
  getDiyRecipeById,
  getDiyRecipesByCategory,
  getDiyRecipesForCocktail,
  findMatchingCocktails,
  findAlmostThere,
  getAllCategories,
};

// ─── Unified helpers ───

export function getFullCategories() {
  const cats = new Set(fullCocktailDatabase.map((c) => c.category));
  return Array.from(cats).sort();
}

export function getCocktailsByTier(tier) {
  if (tier === 'classic') {
    return fullCocktailDatabase.filter((c) => !c.tier || c.tier === 'classic');
  }
  return fullCocktailDatabase.filter((c) => c.tier === tier);
}

export function getCocktailById(id) {
  return fullCocktailDatabase.find((c) => c.id === id);
}

export function getPrepRecipesForCocktail(cocktailId) {
  const cocktail = getCocktailById(cocktailId);
  if (!cocktail || !cocktail.prepRecipes) return [];
  return cocktail.prepRecipes.map((prepId) => getDiyRecipeById(prepId)).filter(Boolean);
}

export function searchCocktails(query) {
  const q = query.toLowerCase();
  return fullCocktailDatabase.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      c.tags.some((t) => t.includes(q)) ||
      c.flavor.some((f) => f.includes(q)) ||
      c.spirit_base.some((s) => s.includes(q))
  );
}
