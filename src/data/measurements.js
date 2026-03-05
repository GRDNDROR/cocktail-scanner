// ─── Measurement Conversion: oz ↔ ml ───
// Database always stores in oz. Conversion happens at render time.

const OZ_TO_ML = 29.5735;

// Units that can be converted between oz and ml
const CONVERTIBLE_UNITS = new Set(['oz', 'ml']);

// Parse amount strings like "2 oz", "0.75 oz", "1 dash", "1 large cube"
const AMOUNT_PATTERN = /^([\d./]+)\s*(oz|ml|dash(?:es)?|drop(?:s)?|barspoon(?:s)?|cup(?:s)?|tsp|tbsp|large cube|whole|splash|rinse|top|float)$/i;

export function parseAmount(amountStr) {
  if (!amountStr) return { value: null, unit: null, raw: amountStr };

  const match = amountStr.match(AMOUNT_PATTERN);
  if (!match) return { value: null, unit: null, raw: amountStr };

  let value = match[1];
  // Handle fractions like "1/2", "3/4"
  if (value.includes('/')) {
    const [num, den] = value.split('/');
    value = parseFloat(num) / parseFloat(den);
  } else {
    value = parseFloat(value);
  }

  return { value, unit: match[2].toLowerCase(), raw: amountStr };
}

export function convertAmount(amountStr, targetUnit) {
  const { value, unit, raw } = parseAmount(amountStr);

  // Non-convertible amounts pass through unchanged
  if (value === null || !CONVERTIBLE_UNITS.has(unit)) {
    return raw;
  }

  // Already in target unit
  if (unit === targetUnit) return raw;

  if (unit === 'oz' && targetUnit === 'ml') {
    const ml = value * OZ_TO_ML;
    // Round to nearest 5ml for clean bartender-friendly numbers (30, 45, 60, 90...)
    const rounded = Math.round(ml / 5) * 5;
    return `${rounded} ml`;
  }

  if (unit === 'ml' && targetUnit === 'oz') {
    const oz = Math.round((value / OZ_TO_ML) * 4) / 4; // Round to nearest 0.25oz
    return `${oz} oz`;
  }

  return raw;
}

// Convert all ingredients in a recipe to target unit
export function convertIngredients(ingredients, targetUnit) {
  return ingredients.map((ing) => ({
    ...ing,
    displayAmount: targetUnit === 'ml' && ing.amountMl
      ? ing.amountMl
      : targetUnit === 'ml'
        ? convertAmount(ing.amount, 'ml')
        : ing.amount,
  }));
}
