export const PORTION_STANDARDS: Record<string, { grams: number; unit: string }> = {
  "Biryanis": { grams: 300, unit: "g" },
  "Curries Veg": { grams: 150, unit: "g" },
  "Curries Non-Veg": { grams: 200, unit: "g" },
  "Dal Sambar Rasam": { grams: 150, unit: "g" },
  "Rice & Noodles": { grams: 100, unit: "g" },
  "Fresh Chutneys": { grams: 25, unit: "g" },
  "Indian Breads": { grams: 120, unit: "g" },
  "Desserts": { grams: 100, unit: "g" },
  "Deserts": { grams: 100, unit: "g" },
  "Accompaniments": { grams: 50, unit: "g" },
  "Salads": { grams: 50, unit: "g" },
  "Welcome Drink": { grams: 200, unit: "ml" },
  "Veg Appetizers": { grams: 100, unit: "g" },
  "Non-Veg Appetizers": { grams: 100, unit: "g" },
  "Non-Veg Appetizers ": { grams: 100, unit: "g" },
  "Non-Veg Appetizers (Premium)": { grams: 100, unit: "g" },
  "Live Stations": { grams: 150, unit: "g" },
};

export const DEFAULT_PORTION = { grams: 150, unit: "g" };

export function getPortionForCategory(category: string | null): { grams: number; unit: string } {
  if (!category) return DEFAULT_PORTION;
  return PORTION_STANDARDS[category] ?? DEFAULT_PORTION;
}
