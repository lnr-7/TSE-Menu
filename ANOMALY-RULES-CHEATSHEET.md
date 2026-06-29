# TSE ERP — Anomaly Rules Quick Reference

**19 Practical Data Quality Rules — At a Glance**

---

## WASTAGE RULES (5)

| Rule ID | Condition | Level | Action |
|---------|-----------|-------|--------|
| `wastage_produced_exceeds_yield` | Produced > Recipe Yield (>10%) | ❌ ERROR | Block save — physically impossible |
| `wastage_consumed_exceeds_produced` | Consumed > Produced | ❌ ERROR | Block save — ate more than made |
| `wastage_extremely_high` | Wastage > 80% | ⚠️ WARNING | Investigate — extreme loss |
| `wastage_suspiciously_low` | Wastage < 2% | ℹ️ INFO | Verify logging — unrealistically clean |
| `wastage_cost_anomaly` | Wasted cost 3x expected | ⚠️ WARNING | Review waste reason |

**Example:** Yield 20kg, Produced 30kg → FLAG ERROR ✗

---

## EVENT PAX RULES (3)

| Rule ID | Condition | Level | Action |
|---------|-----------|-------|--------|
| `pax_shortfall` | Final PAX < 80% guaranteed | ⚠️ WARNING | Check revenue impact |
| `pax_overrun` | Final PAX > 120% guaranteed | ℹ️ INFO | Review capacity planning |
| `price_pax_mismatch` | Final price doesn't align with PAX change | ⚠️ WARNING | Verify billing adjustment |

**Example:** Guaranteed 200, Actual 140 → FLAG WARNING ⚠️

---

## MENU RULES (3)

| Rule ID | Condition | Level | Action |
|---------|-----------|-------|--------|
| `menu_pax_mismatch` | Sum of menu PAX ≠ event PAX | ⚠️ WARNING | Realign menu quantities |
| `menu_cost_margin_low` | Margin < 15% | ⚠️ WARNING | Pricing too thin |
| `menu_items_uncosted` | Any item cost = ₹0 | ❌ ERROR | Block save — link recipes |

**Example:** Event 200 PAX, Menu 330 PAX total → FLAG WARNING ⚠️

---

## INVENTORY RULES (2)

| Rule ID | Condition | Level | Action |
|---------|-----------|-------|--------|
| `inventory_insufficient_stock` | Issuing OUT > current stock | ❌ ERROR | Block save — stock goes negative |
| `inventory_unit_rate_anomaly` | Rate deviates >50% from current | ⚠️ WARNING | Verify price change |

**Example:** Stock 50kg, Issuing 75kg → FLAG ERROR ✗

---

## RECIPE RULES (4)

| Rule ID | Condition | Level | Action |
|---------|-----------|-------|--------|
| `recipe_cost_zero` | Cost/100pax = ₹0 | ❌ ERROR | Block save — incomplete |
| `recipe_yield_invalid` | Yield ≤ 0 | ❌ ERROR | Block save — invalid output |
| `recipe_cost_per_kg_extreme` | Cost/kg > ₹5000 or < ₹10 | ℹ️ INFO | Verify luxury or data error |
| `recipe_ingredients_uncosted` | Any ingredient cost = ₹0 | ⚠️ WARNING | Add ingredient costs |

**Example:** Cost ₹0 or Yield -5kg → FLAG ERROR ✗

---

## SESSION RULES (3)

| Rule ID | Condition | Level | Action |
|---------|-----------|-------|--------|
| `session_too_short` | Duration < 1 hour | ℹ️ INFO | Verify rushed timing |
| `session_too_long` | Duration > 8 hours | ℹ️ INFO | Plan staff rotation |
| `session_zero_pax` | Session PAX = 0 | ⚠️ WARNING | Delete or add guests |

**Example:** Session 18:00–18:30 (30min) → FLAG INFO ℹ️

---

## Severity Legend

| Emoji | Level | Action |
|-------|-------|--------|
| ❌ | ERROR (80-95) | **BLOCK SAVE** — Fix immediately |
| ⚠️ | WARNING (40-70) | **ALLOW WITH CAUTION** — User can override if confirmed |
| ℹ️ | INFO (20-40) | **FYI ONLY** — No blocking |

---

## Common Scenarios

### Scenario 1: High Wastage Entry
```
Recipe Yield: 20kg
Produced: 18kg ✓ (within 10% buffer)
Consumed: 3kg
Wastage: 83% → FLAGS: wastage_extremely_high (WARNING)
Action: Show warning toast, let chef confirm high waste reason
```

### Scenario 2: Uncosted Menu Item
```
Menu: Butter Chicken (₹400/pax), Paneer Tikka (₹0/pax)
→ FLAGS: menu_items_uncosted (ERROR)
Action: Block event save, require recipe link
```

### Scenario 3: Attendance Drop
```
Guaranteed: 200 pax
Actual: 140 pax
Final Price: ₹2,00,000 (unchanged)
→ FLAGS: pax_shortfall (WARNING), price_pax_mismatch (WARNING)
Action: Show warnings, verify billing with client
```

### Scenario 4: Impossible Wastage
```
Recipe Yield: 20kg
Produced: 25kg
→ FLAGS: wastage_produced_exceeds_yield (ERROR)
Action: Block save, prompt to fix production quantity
```

---

## Implementation Checklist

- [ ] Import `anomaly-rules.ts` in form components
- [ ] Call anomaly checker on form submit
- [ ] Display errors (block save)
- [ ] Display warnings (show toast, allow override)
- [ ] Display infos (show as note)
- [ ] Add anomaly scores to analytics/reporting
- [ ] Test edge cases (zero values, extreme values, boundary conditions)

---

*Reference Guide for 19 Practical Data Quality Rules*
