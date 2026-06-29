/**
 * TSE ERP — Data Anomaly Detection Rules
 *
 * Flags impossible, suspicious, or risky data conditions based on cross-field logic.
 * Example: Produced qty > recipe yield = impossible, immediate error flag.
 */

export type AnomalyLevel = "error" | "warning" | "info";

export interface Anomaly {
  id: string;
  message: string;
  detail: string;
  level: AnomalyLevel;
  fields: string[];
  suggestion?: string;
  severity_score: number; // 0-100, higher = more severe
}

// ─────────────────────────────────────────────────────────────
// WASTAGE ANOMALIES
// ─────────────────────────────────────────────────────────────

export function checkWastageAnomalies(opts: {
  menuItemName: string;
  recipeYieldKg: number; // Expected yield from recipe
  producedQuantity: number; // Actual produced
  consumedQuantity: number; // Actual consumed
  costPer100Pax: number;
  plannedPax: number;
}): Anomaly[] {
  const anomalies: Anomaly[] = [];

  // RULE 1: Produced > Recipe Yield (IMPOSSIBLE)
  if (opts.producedQuantity > opts.recipeYieldKg * 1.1) {
    // Allow 10% buffer for rounding
    anomalies.push({
      id: "wastage_produced_exceeds_yield",
      message: `❌ IMPOSSIBLE: Produced ${opts.producedQuantity}kg exceeds recipe yield ${opts.recipeYieldKg}kg`,
      detail: `${opts.menuItemName} — Recipe says it yields ${opts.recipeYieldKg}kg, but production logged ${opts.producedQuantity}kg. This violates physical constraints.`,
      level: "error",
      fields: ["event_wastage.producedQuantity", "recipes.recipeYieldKg"],
      suggestion: "Check production log. Did you record the correct quantity or the correct recipe?",
      severity_score: 95,
    });
  }

  // RULE 2: Consumed > Produced (IMPOSSIBLE)
  if (opts.consumedQuantity > opts.producedQuantity) {
    anomalies.push({
      id: "wastage_consumed_exceeds_produced",
      message: `❌ IMPOSSIBLE: Consumed ${opts.consumedQuantity}kg exceeds produced ${opts.producedQuantity}kg`,
      detail: `You logged ${opts.producedQuantity}kg produced but ${opts.consumedQuantity}kg consumed. Guests ate more than you made.`,
      level: "error",
      fields: ["event_wastage.consumedQuantity", "event_wastage.producedQuantity"],
      suggestion: "Fix the produced or consumed quantity.",
      severity_score: 95,
    });
  }

  // RULE 3: Wastage % extremely high (> 80%)
  if (opts.producedQuantity > 0) {
    const wastagePercent = ((opts.producedQuantity - opts.consumedQuantity) / opts.producedQuantity) * 100;
    if (wastagePercent > 80) {
      anomalies.push({
        id: "wastage_extremely_high",
        message: `⚠️ CRITICAL: ${wastagePercent.toFixed(1)}% wastage (> 80%)`,
        detail: `Only ${opts.consumedQuantity}kg of ${opts.producedQuantity}kg ${opts.menuItemName} was consumed. This is an extreme loss.`,
        level: "warning",
        fields: ["event_wastage.wastagePercentage"],
        suggestion: "Investigate: dish unpopular? Over-production? Equipment failure? Spoilage?",
        severity_score: 85,
      });
    }

    // RULE 4: Wastage % suspiciously low (< 2%) — possible under-reporting
    if (wastagePercent < 2 && opts.producedQuantity > 5) {
      anomalies.push({
        id: "wastage_suspiciously_low",
        message: `⚠️ Suspiciously low wastage: ${wastagePercent.toFixed(2)}% (< 2%)`,
        detail: `${opts.menuItemName}: Almost zero waste logged (${opts.producedQuantity}kg produced, ${opts.consumedQuantity}kg consumed). Realistic?`,
        level: "info",
        fields: ["event_wastage.wastagePercentage"],
        suggestion: "Verify accurate logging. Even well-managed dishes typically have 3-5% waste.",
        severity_score: 30,
      });
    }
  }

  // RULE 5: Cost anomaly — wastage cost too high relative to dish cost
  if (opts.costPer100Pax > 0 && opts.plannedPax > 0) {
    const costPerPax = opts.costPer100Pax / 100; // Per single guest
    const wasteCostExpected = costPerPax * opts.plannedPax * 0.1; // Assume ~10% waste cost
    const actualWasteCost = (opts.producedQuantity - opts.consumedQuantity) * (opts.costPer100Pax / opts.recipeYieldKg);

    if (actualWasteCost > wasteCostExpected * 3) {
      anomalies.push({
        id: "wastage_cost_anomaly",
        message: `⚠️ Wasted food cost is ₹${Math.round(actualWasteCost)} (3x expected)`,
        detail: `${opts.menuItemName} — Expected waste ~₹${Math.round(wasteCostExpected)}, but actual ₹${Math.round(actualWasteCost)}. Significant cost impact.`,
        level: "warning",
        fields: ["event_wastage.wastageQuantity", "recipes.costPer100Pax"],
        suggestion: "High wastage cost. Review production/serving practices or recipe sizing.",
        severity_score: 70,
      });
    }
  }

  return anomalies;
}

// ─────────────────────────────────────────────────────────────
// EVENT PAX ANOMALIES
// ─────────────────────────────────────────────────────────────

export function checkPaxAnomalies(opts: {
  guaranteed_pax: number;
  final_pax: number;
  quoted_price: number;
  final_price?: number;
}): Anomaly[] {
  const anomalies: Anomaly[] = [];

  const paxDiff = Math.abs(opts.final_pax - opts.guaranteed_pax);
  const paxDiffPercent = (paxDiff / opts.guaranteed_pax) * 100;

  // RULE 6: Final pax significantly lower than guaranteed (revenue loss)
  if (opts.final_pax < opts.guaranteed_pax * 0.8) {
    anomalies.push({
      id: "pax_shortfall",
      message: `⚠️ Attendance shortfall: ${opts.final_pax}/${opts.guaranteed_pax} pax (${paxDiffPercent.toFixed(0)}% below)`,
      detail: `Only ${opts.final_pax} guests attended out of ${opts.guaranteed_pax} guaranteed. Revenue loss of ${paxDiff} x cost_per_pax.`,
      level: "warning",
      fields: ["events.event_final_pax", "events.event_guaranteed_pax"],
      suggestion: "Check if final_price reflects the shortfall, or if client was still billed for guaranteed pax.",
      severity_score: 60,
    });
  }

  // RULE 7: Final pax significantly higher than guaranteed (operational stress)
  if (opts.final_pax > opts.guaranteed_pax * 1.2) {
    anomalies.push({
      id: "pax_overrun",
      message: `⚠️ Attendance overrun: ${opts.final_pax}/${opts.guaranteed_pax} pax (+${paxDiffPercent.toFixed(0)}%)`,
      detail: `${paxDiff} more guests than guaranteed. Potential operational stress on kitchen & staff.`,
      level: "info",
      fields: ["events.event_final_pax", "events.event_guaranteed_pax"],
      suggestion: "Review staff/kitchen capacity for future similar events. May need larger buffering.",
      severity_score: 40,
    });
  }

  // RULE 8: Pax mismatch with final_price
  if (opts.final_price && opts.quoted_price > 0) {
    const expectedFinalPrice = opts.quoted_price * (opts.final_pax / opts.guaranteed_pax);
    const priceDiff = Math.abs(opts.final_price - expectedFinalPrice);
    const priceDiffPercent = (priceDiff / expectedFinalPrice) * 100;

    if (priceDiffPercent > 20) {
      anomalies.push({
        id: "price_pax_mismatch",
        message: `⚠️ Price doesn't align with final pax: quoted ₹${opts.quoted_price}, final ₹${opts.final_price} (${priceDiffPercent.toFixed(0)}% deviation)`,
        detail: `With ${opts.final_pax} final pax (vs ${opts.guaranteed_pax} guaranteed), expected final price ~₹${Math.round(expectedFinalPrice)}, but logged ₹${opts.final_price}.`,
        level: "warning",
        fields: ["events.event_final_price", "events.event_guaranteed_pax", "events.event_final_pax"],
        suggestion: "Verify price adjustment logic. Did client negotiate? Was discount applied? Check billing.",
        severity_score: 65,
      });
    }
  }

  return anomalies;
}

// ─────────────────────────────────────────────────────────────
// EVENT MENU ANOMALIES
// ─────────────────────────────────────────────────────────────

export function checkMenuAnomalies(opts: {
  eventName: string;
  eventPax: number;
  menuItems: Array<{ name: string; plannedPax: number; costPerPax: number }>;
  quotedPrice: number;
}): Anomaly[] {
  const anomalies: Anomaly[] = [];

  // RULE 9: Menu pax total doesn't match event pax
  const totalMenuPax = opts.menuItems.reduce((sum, item) => sum + item.plannedPax, 0);
  if (totalMenuPax !== opts.eventPax) {
    anomalies.push({
      id: "menu_pax_mismatch",
      message: `⚠️ Menu pax total (${totalMenuPax}) ≠ event pax (${opts.eventPax})`,
      detail: `Sum of menu item pax: ${totalMenuPax}. Event guaranteed pax: ${opts.eventPax}. Mismatch suggests under/over-ordering.`,
      level: "warning",
      fields: ["event_menu_items.event_menu_item_planned_pax", "events.event_guaranteed_pax"],
      suggestion: "Adjust menu quantities to match event pax, or confirm intentional variance (e.g., some guests skip certain courses).",
      severity_score: 50,
    });
  }

  // RULE 10: Total menu cost per pax significantly differs from quoted price per pax
  const totalMenuCost = opts.menuItems.reduce((sum, item) => sum + item.costPerPax * item.plannedPax, 0);
  const menuCostPerPax = opts.eventPax > 0 ? totalMenuCost / opts.eventPax : 0;
  const quotedPricePerPax = opts.eventPax > 0 ? opts.quotedPrice / opts.eventPax : 0;

  if (quotedPricePerPax > 0) {
    const costMargin = quotedPricePerPax - menuCostPerPax;
    const costMarginPercent = (costMargin / quotedPricePerPax) * 100;

    if (costMarginPercent < 15) {
      anomalies.push({
        id: "menu_cost_margin_low",
        message: `⚠️ Low margin: Cost ₹${Math.round(menuCostPerPax)}/pax, Price ₹${Math.round(quotedPricePerPax)}/pax (${costMarginPercent.toFixed(0)}% margin)`,
        detail: `${opts.eventName}: Menu cost per pax (₹${Math.round(menuCostPerPax)}) leaves only ${costMarginPercent.toFixed(0)}% margin on quoted price (₹${Math.round(quotedPricePerPax)}). Very thin.`,
        level: "warning",
        fields: ["event_menu_items.event_menu_item_cost_per_pax", "events.event_quoted_price"],
        suggestion: "Check margin policy. <15% margin leaves little room for operational costs, overhead, profit.",
        severity_score: 55,
      });
    }

    if (costMarginPercent > 60) {
      anomalies.push({
        id: "menu_cost_margin_high",
        message: `ℹ️ High margin: Cost ₹${Math.round(menuCostPerPax)}/pax, Price ₹${Math.round(quotedPricePerPax)}/pax (${costMarginPercent.toFixed(0)}% margin)`,
        detail: `${opts.eventName}: Unusually high margin (${costMarginPercent.toFixed(0)}%). May indicate premium pricing or budget items.`,
        level: "info",
        fields: ["event_menu_items.event_menu_item_cost_per_pax", "events.event_quoted_price"],
        suggestion: "Verify pricing is intentional (premium event, add-ons, overhead, profit target).",
        severity_score: 25,
      });
    }
  }

  // RULE 11: Menu items without recipes/costing
  const itemsWithoutRecipe = opts.menuItems.filter((item) => item.costPerPax === 0);
  if (itemsWithoutRecipe.length > 0) {
    anomalies.push({
      id: "menu_items_uncosted",
      message: `❌ ${itemsWithoutRecipe.length} menu item(s) have no cost: ${itemsWithoutRecipe.map((i) => i.name).join(", ")}`,
      detail: `These items will skew cost calculations and make event profitability unclear.`,
      level: "error",
      fields: ["event_menu_items.event_menu_item_cost_per_pax"],
      suggestion: "Create or link recipes with costs before finalizing event.",
      severity_score: 80,
    });
  }

  return anomalies;
}

// ─────────────────────────────────────────────────────────────
// INVENTORY ANOMALIES
// ─────────────────────────────────────────────────────────────

export function checkInventoryAnomalies(opts: {
  itemName: string;
  currentStock: number;
  transactionQuantity: number;
  transactionDirection: "IN" | "OUT";
  unitRate: number;
  currentUnitRate: number;
}): Anomaly[] {
  const anomalies: Anomaly[] = [];

  // RULE 12: Stock going OUT but insufficient balance
  if (opts.transactionDirection === "OUT" && opts.currentStock < opts.transactionQuantity) {
    const shortage = opts.transactionQuantity - opts.currentStock;
    anomalies.push({
      id: "inventory_insufficient_stock",
      message: `❌ IMPOSSIBLE: Trying to issue ${opts.transactionQuantity} units but only ${opts.currentStock} in stock`,
      detail: `${opts.itemName} — Shortage of ${shortage} units. Stock level would go negative.`,
      level: "error",
      fields: ["store_transactions.store_transaction_qty_change", "store_stock.store_stock_qty"],
      suggestion: "Reduce issue quantity or receive stock first (IN transaction).",
      severity_score: 90,
    });
  }

  // RULE 13: Unit rate anomaly — huge deviation from current rate
  if (opts.currentUnitRate > 0) {
    const rateDiff = Math.abs(opts.unitRate - opts.currentUnitRate);
    const rateDiffPercent = (rateDiff / opts.currentUnitRate) * 100;

    if (rateDiffPercent > 50) {
      anomalies.push({
        id: "inventory_unit_rate_anomaly",
        message: `⚠️ Unit rate deviation: ₹${opts.unitRate} vs current ₹${opts.currentUnitRate} (${rateDiffPercent.toFixed(0)}% different)`,
        detail: `${opts.itemName} — Transaction unit rate (₹${opts.unitRate}) differs significantly from current rate (₹${opts.currentUnitRate}). Price spike or data error?`,
        level: "warning",
        fields: ["store_transactions.store_transaction_unit_rate", "store_stock.store_stock_unit_rate"],
        suggestion: "Verify rate is correct. If supplier raised prices, update cost_master.",
        severity_score: 50,
      });
    }
  }

  return anomalies;
}

// ─────────────────────────────────────────────────────────────
// RECIPE ANOMALIES
// ─────────────────────────────────────────────────────────────

export function checkRecipeAnomalies(opts: {
  recipeName: string;
  yieldKg: number;
  costPer100Pax: number;
  ingredients: Array<{ name: string; ratePerUnit: number; quantity: number }>;
}): Anomaly[] {
  const anomalies: Anomaly[] = [];

  // RULE 14: Recipe cost = 0 (impossible or incomplete)
  if (opts.costPer100Pax === 0) {
    anomalies.push({
      id: "recipe_cost_zero",
      message: `❌ Recipe cost is ₹0 for ${opts.recipeName}`,
      detail: `Cannot use this recipe for event costing until costs are added.`,
      level: "error",
      fields: ["recipes.recipe_cost_100pax"],
      suggestion: "Add ingredient costs to the recipe.",
      severity_score: 85,
    });
  }

  // RULE 15: Recipe yield = 0 or negative
  if (opts.yieldKg <= 0) {
    anomalies.push({
      id: "recipe_yield_invalid",
      message: `❌ Recipe yield is ${opts.yieldKg}kg (must be > 0)`,
      detail: `${opts.recipeName} cannot have zero or negative yield. Cannot scale production from this.`,
      level: "error",
      fields: ["recipes.recipe_yield_kg"],
      suggestion: "Set a valid yield weight.",
      severity_score: 90,
    });
  }

  // RULE 16: Cost per kg is suspiciously high/low
  if (opts.yieldKg > 0 && opts.costPer100Pax > 0) {
    const costPerKg = opts.costPer100Pax / (opts.yieldKg / 100); // Assuming yieldKg is per 100pax
    if (costPerKg > 5000) {
      anomalies.push({
        id: "recipe_cost_per_kg_high",
        message: `⚠️ Recipe cost ₹${costPerKg.toFixed(0)}/kg is very high`,
        detail: `${opts.recipeName} — Cost per kg (₹${costPerKg.toFixed(0)}) suggests premium or luxury ingredients.`,
        level: "info",
        fields: ["recipes.recipe_cost_100pax"],
        suggestion: "Verify this is intentional (truffles, caviar, etc). For standard dishes, check ingredient costs.",
        severity_score: 35,
      });
    }

    if (costPerKg < 10) {
      anomalies.push({
        id: "recipe_cost_per_kg_low",
        message: `⚠️ Recipe cost ₹${costPerKg.toFixed(0)}/kg is suspiciously low`,
        detail: `${opts.recipeName} — Cost per kg (₹${costPerKg.toFixed(0)}) is unusually cheap for catering.`,
        level: "info",
        fields: ["recipes.recipe_cost_100pax"],
        suggestion: "Verify ingredient costs are accurate. May indicate missing/wrong inputs.",
        severity_score: 40,
      });
    }
  }

  // RULE 17: Ingredients missing cost rates
  const uncostedIngredients = opts.ingredients.filter((ing) => ing.ratePerUnit === 0);
  if (uncostedIngredients.length > 0) {
    anomalies.push({
      id: "recipe_ingredients_uncosted",
      message: `⚠️ ${uncostedIngredients.length} ingredient(s) in ${opts.recipeName} have no cost`,
      detail: `Missing costs: ${uncostedIngredients.map((i) => i.name).join(", ")}. Recipe cost calculation will be incomplete.`,
      level: "warning",
      fields: ["recipes.recipe_ingredients_json"],
      suggestion: "Add cost rates for all ingredients before using this recipe in events.",
      severity_score: 60,
    });
  }

  return anomalies;
}

// ─────────────────────────────────────────────────────────────
// SESSION ANOMALIES
// ─────────────────────────────────────────────────────────────

export function checkSessionAnomalies(opts: {
  eventName: string;
  sessions: Array<{
    date: string;
    startTime: string;
    endTime: string;
    pax: number;
  }>;
}): Anomaly[] {
  const anomalies: Anomaly[] = [];

  for (let i = 0; i < opts.sessions.length; i++) {
    const session = opts.sessions[i];
    const [startH, startM] = session.startTime.split(":").map(Number);
    const [endH, endM] = session.endTime.split(":").map(Number);
    const startMins = startH * 60 + startM;
    const endMins = endH * 60 + endM;
    const durationMins = endMins - startMins;

    // RULE 18: Session duration unrealistic (< 1hr or > 8hrs)
    if (durationMins < 60) {
      anomalies.push({
        id: "session_too_short",
        message: `⚠️ Session ${i + 1} duration only ${durationMins} minutes (< 1 hour)`,
        detail: `${opts.eventName} — ${session.startTime} to ${session.endTime}. Very short for meal service.`,
        level: "info",
        fields: ["events.event_time"],
        suggestion: "Verify timing. Most meals need 1-3 hours for service.",
        severity_score: 25,
      });
    }

    if (durationMins > 480) {
      anomalies.push({
        id: "session_too_long",
        message: `ℹ️ Session ${i + 1} duration ${(durationMins / 60).toFixed(1)} hours (> 8 hours)`,
        detail: `${opts.eventName} — ${session.startTime} to ${session.endTime}. Extended event, verify kitchen/staff stamina.`,
        level: "info",
        fields: ["events.event_time"],
        suggestion: "Plan break schedules and staff rotation for long events.",
        severity_score: 30,
      });
    }

    // RULE 19: Session pax = 0
    if (session.pax === 0) {
      anomalies.push({
        id: "session_zero_pax",
        message: `⚠️ Session ${i + 1} has 0 pax`,
        detail: `${opts.eventName} — Empty session. Remove or add guests.`,
        level: "warning",
        fields: ["events.event_guaranteed_pax"],
        suggestion: "Delete empty sessions.",
        severity_score: 50,
      });
    }
  }

  return anomalies;
}

// ─────────────────────────────────────────────────────────────
// Aggregate Anomaly Check
// ─────────────────────────────────────────────────────────────

export function getAllAnomalies(allAnomalies: Anomaly[]): {
  errors: Anomaly[];
  warnings: Anomaly[];
  infos: Anomaly[];
  totalSeverity: number;
} {
  const errors = allAnomalies.filter((a) => a.level === "error");
  const warnings = allAnomalies.filter((a) => a.level === "warning");
  const infos = allAnomalies.filter((a) => a.level === "info");
  const totalSeverity = allAnomalies.reduce((sum, a) => sum + a.severity_score, 0);

  return { errors, warnings, infos, totalSeverity };
}
