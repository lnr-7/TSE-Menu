# TSE ERP — Anomaly Detection Rules Guide

**19 practical quality rules that flag impossible, suspicious, or risky data.**

---

## What is an Anomaly?

An anomaly is a data condition that violates business logic or physics. Examples:

- ❌ **IMPOSSIBLE:** Produced 30kg but recipe yields 20kg → impossible physics
- ❌ **IMPOSSIBLE:** Consumed 30kg but produced 20kg → guests ate more than made
- ⚠️ **SUSPICIOUS:** Wastage 85% → almost all food wasted, investigate why
- ℹ️ **WARNING:** 2% wastage → unrealistically low, check if logging is real
- ⚠️ **RISKY:** Event 2 days away, tight timeline for kitchen/stores

Each anomaly has:
- **ID** — Machine-readable identifier
- **Message** — Short, user-facing description with emoji for severity
- **Detail** — Explanation of the issue and impact
- **Level** — `error` (block save), `warning` (allow with caution), `info` (FYI)
- **Severity Score** — 0-100, higher = more critical
- **Suggestion** — What to do about it

---

## Rule Categories (19 Rules)

### WASTAGE RULES (5)

#### Rule 1: Produced > Recipe Yield (ERROR)
**Anomaly ID:** `wastage_produced_exceeds_yield`

If **produced quantity exceeds recipe yield by >10%**, it's physically impossible.

```
Recipe: Butter Chicken yields 20kg
Logged Production: 30kg ← IMPOSSIBLE
```

**Why:** Recipe defines expected output. Producing more violates physics.
**Severity:** 95/100 (BLOCK SAVE)
**Suggestion:** Check production log — wrong recipe or wrong quantity?

---

#### Rule 2: Consumed > Produced (ERROR)
**Anomaly ID:** `wastage_consumed_exceeds_produced`

If **consumed > produced**, guests ate more than you made.

```
Produced: 20kg
Consumed: 25kg ← IMPOSSIBLE
```

**Why:** Cannot eat more than exists.
**Severity:** 95/100 (BLOCK SAVE)
**Suggestion:** Correct the produced or consumed number.

---

#### Rule 3: Wastage > 80% (WARNING)
**Anomaly ID:** `wastage_extremely_high`

If **more than 80% of production is wasted**, investigate immediately.

```
Produced: 100kg
Consumed: 15kg
Wastage: 85% ← CRITICAL
```

**Why:** Extreme loss = quality issue, over-production, unpopular dish, spoilage, or waste.
**Severity:** 85/100 (ALLOW WITH WARNING)
**Suggestion:** Review dish popularity, portion sizing, production timing, storage.

---

#### Rule 4: Wastage < 2% (INFO)
**Anomaly ID:** `wastage_suspiciously_low`

If **wastage is < 2%**, logging may be inaccurate.

```
Produced: 100kg
Consumed: 99kg
Wastage: 1% ← TOO CLEAN
```

**Why:** Real-world catering always has trim loss, spillage, plate waste. <2% is unrealistic.
**Severity:** 30/100 (INFO ONLY)
**Suggestion:** Verify logging. Standard is 3-10% depending on dish.

---

#### Rule 5: Wastage Cost Anomaly (WARNING)
**Anomaly ID:** `wastage_cost_anomaly`

If **wasted food cost is 3x higher than expected**, flag for review.

```
Expected Waste Cost: ₹500
Actual Waste Cost: ₹1800 (3x) ← ALERT
```

**Why:** Indicates either high waste % or expensive ingredients wasted.
**Severity:** 70/100 (WARNING)
**Suggestion:** Review waste reason and production process.

---

### EVENT PAX ANOMALIES (3)

#### Rule 6: Attendance Shortfall (WARNING)
**Anomaly ID:** `pax_shortfall`

If **final_pax < 80% of guaranteed_pax**, significant no-show.

```
Guaranteed: 200 pax
Actual: 140 pax (70% ← SHORTFALL)
```

**Why:** Revenue loss; kitchen over-prepared; food waste increases.
**Severity:** 60/100 (WARNING)
**Suggestion:** Check final_price — was client still billed for guaranteed pax? What's policy?

---

#### Rule 7: Attendance Overrun (INFO)
**Anomaly ID:** `pax_overrun`

If **final_pax > 120% of guaranteed_pax**, operational stress.

```
Guaranteed: 200 pax
Actual: 260 pax (+30% ← OVERRUN)
```

**Why:** Unexpected guests strain kitchen, staff, stock.
**Severity:** 40/100 (INFO)
**Suggestion:** Review team capacity. Plan for 20% buffer next time.

---

#### Rule 8: Price-PAX Mismatch (WARNING)
**Anomaly ID:** `price_pax_mismatch`

If **final_price doesn't align with final_pax vs guaranteed_pax**, pricing logic is off.

```
Guaranteed: 200 pax @ ₹1000/pax = ₹2,00,000 quoted
Actual: 180 pax, but final_price = ₹2,10,000
Deviation: 20%+ ← CHECK BILLING
```

**Why:** May indicate unpaid adjustments, discount errors, or billing disputes.
**Severity:** 65/100 (WARNING)
**Suggestion:** Verify price adjustment reflects actual pax and any discounts/premiums.

---

### EVENT MENU ANOMALIES (3)

#### Rule 9: Menu PAX Mismatch (WARNING)
**Anomaly ID:** `menu_pax_mismatch`

If **sum of menu item pax ≠ event guaranteed_pax**, ordering is misaligned.

```
Event Pax: 200
Menu Items:
  - Butter Chicken: 150 pax
  - Paneer Tikka: 130 pax
  - Salad: 50 pax
  Total: 330 pax ← DOESN'T MATCH
```

**Why:** Some dishes have extra or some guests skip certain courses.
**Severity:** 50/100 (WARNING)
**Suggestion:** Align menu quantities to pax (e.g., 200 pax = sum of all dishes = 200).

---

#### Rule 10: Menu Cost Margin Too Low (WARNING)
**Anomaly ID:** `menu_cost_margin_low`

If **margin < 15%**, pricing is too tight.

```
Menu Cost/pax: ₹800
Quoted Price/pax: ₹900
Margin: 11% (₹100/pax) ← THIN
```

**Why:** Leaves little room for overhead, staff, profit, contingencies.
**Severity:** 55/100 (WARNING)
**Suggestion:** Review pricing policy. Consider increasing menu cost efficiency or price.

---

#### Rule 11: Menu Items Without Costs (ERROR)
**Anomaly ID:** `menu_items_uncosted`

If **any menu item has cost = ₹0**, event profitability is unknown.

```
Selected Items:
  - Butter Chicken: ₹400/pax
  - ???Mystery Dish???: ₹0/pax ← NO RECIPE
```

**Why:** Cannot calculate true event cost or profitability.
**Severity:** 80/100 (BLOCK SAVE)
**Suggestion:** Link recipes to all menu items before confirming event.

---

### INVENTORY ANOMALIES (2)

#### Rule 12: Insufficient Stock (ERROR)
**Anomaly ID:** `inventory_insufficient_stock`

If **issuing OUT quantity > current stock**, balance goes negative.

```
Current Stock: 50 kg
Trying to Issue: 75 kg ← IMPOSSIBLE
```

**Why:** Cannot issue what you don't have.
**Severity:** 90/100 (BLOCK SAVE)
**Suggestion:** Reduce issue quantity or receive more stock first.

---

#### Rule 13: Unit Rate Anomaly (WARNING)
**Anomaly ID:** `inventory_unit_rate_anomaly`

If **transaction rate deviates >50% from current rate**, pricing jumped.

```
Current Rate: ₹100/kg
Transaction Rate: ₹175/kg (+75% ← SPIKE)
```

**Why:** Supplier price increase or data error.
**Severity:** 50/100 (WARNING)
**Suggestion:** Verify if supplier raised prices. Update cost_master if permanent.

---

### RECIPE ANOMALIES (3)

#### Rule 14: Recipe Cost = ₹0 (ERROR)
**Anomaly ID:** `recipe_cost_zero`

If **recipe cost_100pax = ₹0**, recipe is incomplete.

```
Recipe: Butter Chicken
Cost/100pax: ₹0 ← INCOMPLETE
```

**Why:** Cannot price events using this recipe.
**Severity:** 85/100 (BLOCK SAVE)
**Suggestion:** Add ingredient costs to the recipe.

---

#### Rule 15: Recipe Yield Invalid (ERROR)
**Anomaly ID:** `recipe_yield_invalid`

If **yield_kg ≤ 0**, cannot scale production.

```
Recipe: Biryanis
Yield: -5kg ← IMPOSSIBLE
```

**Why:** Cannot produce negative or zero quantity.
**Severity:** 90/100 (BLOCK SAVE)
**Suggestion:** Set valid yield (e.g., "This recipe yields 20kg").

---

#### Rule 16: Cost Per KG Extreme (INFO)
**Anomaly ID:** `recipe_cost_per_kg_high` or `recipe_cost_per_kg_low`

If **cost/kg > ₹5000 or < ₹10**, verify ingredient inputs.

```
Cost/kg: ₹8000 (likely premium: saffron, truffles, caviar)
Cost/kg: ₹5 (suspiciously cheap, likely missing costs)
```

**Why:** Outliers suggest luxury ingredients or data errors.
**Severity:** 35-40/100 (INFO)
**Suggestion:** Verify ingredient costs are accurate.

---

#### Rule 17: Ingredients Uncosted (WARNING)
**Anomaly ID:** `recipe_ingredients_uncosted`

If **any ingredient has rate = ₹0**, cost calculation is incomplete.

```
Butter Chicken Ingredients:
  - Chicken: ₹300/kg
  - Cream: ₹0/L ← MISSING COST
  - Butter: ₹400/kg
```

**Why:** Total recipe cost will be wrong.
**Severity:** 60/100 (WARNING)
**Suggestion:** Add cost rates for all ingredients.

---

### SESSION ANOMALIES (2)

#### Rule 18: Session Duration Unrealistic (INFO)
**Anomaly ID:** `session_too_short` or `session_too_long`

If **duration < 1 hour or > 8 hours**, verify timing.

```
Session 1: 18:00 - 18:30 (30 min ← TOO SHORT)
Session 2: 10:00 - 18:00 (8 hours ← LONG)
```

**Why:** <1hr is rushed, >8hrs requires staff rotation planning.
**Severity:** 25-30/100 (INFO)
**Suggestion:** Most meals need 1-3 hours. Plan breaks for long events.

---

#### Rule 19: Session Zero PAX (WARNING)
**Anomaly ID:** `session_zero_pax`

If **session pax = 0**, session is empty.

```
Session 1: 18:00 (50 pax)
Session 2: 20:00 (0 pax ← EMPTY)
```

**Why:** Pointless session; wastes planning.
**Severity:** 50/100 (WARNING)
**Suggestion:** Delete empty sessions or add guests.

---

## Usage in Code

### 1. Check Wastage for Anomalies

```typescript
import { checkWastageAnomalies } from "@/lib/anomaly-rules";

const anomalies = checkWastageAnomalies({
  menuItemName: "Butter Chicken",
  recipeYieldKg: 20,
  producedQuantity: 30, // ← ERROR: exceeds yield
  consumedQuantity: 15,
  costPer100Pax: 400,
  plannedPax: 100,
});

// Result:
// [
//   {
//     id: "wastage_produced_exceeds_yield",
//     message: "❌ IMPOSSIBLE: Produced 30kg exceeds recipe yield 20kg",
//     level: "error",
//     severity_score: 95,
//     ...
//   }
// ]
```

### 2. Check Event PAX Anomalies

```typescript
import { checkPaxAnomalies } from "@/lib/anomaly-rules";

const anomalies = checkPaxAnomalies({
  guaranteed_pax: 200,
  final_pax: 140, // ← 30% shortfall
  quoted_price: 200000,
  final_price: 200000,
});

// Flags: attendance_shortfall (warning)
```

### 3. Check Menu Anomalies

```typescript
import { checkMenuAnomalies } from "@/lib/anomaly-rules";

const anomalies = checkMenuAnomalies({
  eventName: "Sharma Wedding",
  eventPax: 200,
  menuItems: [
    { name: "Butter Chicken", plannedPax: 150, costPerPax: 300 },
    { name: "Paneer Tikka", plannedPax: 150, costPerPax: 250 }, // ← Total 300 ≠ 200
    { name: "Salad", plannedPax: 0, costPerPax: 0 }, // ← Uncosted
  ],
  quotedPrice: 60000,
});

// Flags: menu_pax_mismatch, menu_items_uncosted
```

### 4. Aggregate and Display

```typescript
import { getAllAnomalies, checkWastageAnomalies, checkMenuAnomalies } from "@/lib/anomaly-rules";

const allAnomalies = [
  ...checkWastageAnomalies(wastageData),
  ...checkMenuAnomalies(menuData),
  ...checkPaxAnomalies(paxData),
];

const { errors, warnings, infos, totalSeverity } = getAllAnomalies(allAnomalies);

console.log(`${errors.length} errors, ${warnings.length} warnings, ${infos.length} notes`);
console.log(`Total severity score: ${totalSeverity}`);

// Display to user
<ValidationSummary
  errors={errors.map(a => ({ field: a.id, message: a.message }))}
  flags={[...warnings, ...infos].map(a => ({
    type: a.id,
    field: a.fields[0],
    message: a.message,
    severity: a.level,
    suggestion: a.suggestion,
  }))}
/>
```

---

## Integration Points

Where to call these rules:

| Form | Rule Function | When to Call |
|---|---|---|
| **Wastage Recording** | `checkWastageAnomalies()` | On submit, before save |
| **Event Edit (PAX)** | `checkPaxAnomalies()` | On submit, before save |
| **Event Edit (Menu)** | `checkMenuAnomalies()` | When menu changes or on submit |
| **Event Edit (Sessions)** | `checkSessionAnomalies()` | On submit, before release to ops |
| **Inventory Transaction** | `checkInventoryAnomalies()` | On submit, before save |
| **Recipe Create/Edit** | `checkRecipeAnomalies()` | On submit, before save |

---

## Severity Levels Explained

| Level | Severity Score | Action |
|---|---|---|
| **Error** | 80-95 | 🛑 **BLOCK SAVE** — Fix before proceeding. Impossible data. |
| **Warning** | 40-70 | ⚠️ **ALLOW WITH CAUTION** — Show toast, but let user override if confirmed. |
| **Info** | 20-40 | ℹ️ **FYI ONLY** — Show as note, no blocking. |

---

## Example: Complete Wastage Entry with Anomaly Check

```typescript
import { useFormValidation } from "@/lib/useFormValidation";
import { EventWastageSchema, validateWastageLogic } from "@/lib/validation";
import { checkWastageAnomalies } from "@/lib/anomaly-rules";
import { ValidationSummary } from "@/components/ui/validation-display";
import { useToast } from "@/components/ui/error-toast";

export function WastageRecorder() {
  const validation = useFormValidation();
  const toast = useToast();
  const [wastage, setWastage] = useState({
    menuItemName: "Butter Chicken",
    recipeYieldKg: 20,
    producedQuantity: 25,
    consumedQuantity: 15,
    costPer100Pax: 400,
    plannedPax: 100,
  });

  function handleSubmit() {
    // 1. Validate schema
    const result = validation.validateForm(EventWastageSchema, wastage);
    if (!result.success) {
      toast.error("Fix validation errors", result.errors.map(e => e.message));
      return;
    }

    // 2. Check business rule validators
    const ruleErrors = validateWastageLogic(wastage.producedQuantity, wastage.consumedQuantity);
    if (ruleErrors.length > 0) {
      toast.error("Business rule violation", ruleErrors.map(e => e.message));
      return;
    }

    // 3. Check anomalies
    const anomalies = checkWastageAnomalies(wastage);
    const { errors: anomalyErrors, warnings } = getAllAnomalies(anomalies);

    if (anomalyErrors.length > 0) {
      toast.error("Critical anomalies detected", anomalyErrors.map(a => a.message));
      return;
    }

    if (warnings.length > 0) {
      const confirmed = confirm(
        `⚠️ Warnings detected:\n${warnings.map(w => w.message).join("\n")}\n\nProceed anyway?`
      );
      if (!confirmed) return;
      toast.warning("Saved with warnings", warnings.map(w => w.message));
    }

    // 4. Save
    saveWastage(wastage);
    toast.success("Wastage recorded");
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
      <ValidationSummary errors={validation.errors} flags={validation.flags} />
      {/* Form fields */}
      <button type="submit">Save Wastage</button>
    </form>
  );
}
```

---

## Notes

- **Anomalies are not blockers by default** — they're _flags_. Use your judgment.
- **Errors block save** — impossible data (produced > yield).
- **Warnings allow override** — suspicious but possible (high wastage).
- **Info is FYI** — context for decision-making (low margin, tight timeline).

---

*Last updated: 2026-06-29*
