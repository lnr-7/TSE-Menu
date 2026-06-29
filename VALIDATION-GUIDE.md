# TSE ERP — Validation & Error Flagging Guide

Complete validation framework for data entry, quality checks, and error flagging.

---

## Overview

Three-layer validation strategy:

1. **Zod Schemas** (`src/lib/validation.ts`) — Type-safe, runtime validation for all domain objects
2. **Business Rule Validators** — Cross-field validation and context-aware checks
3. **Quality Flags** — High-level data quality issues (warnings, suggestions, info)

---

## Files Created

| File | Purpose |
|---|---|
| `src/lib/validation.ts` | All Zod schemas + business validators + flag functions |
| `src/components/ui/error-toast.tsx` | Toast/snackbar UI for error display (error, warning, info, success) |
| `src/lib/useFormValidation.ts` | React hook for managing form validation state |
| `src/components/ui/validation-display.tsx` | Inline error + validation summary components |

---

## Quick Start

### 1. Add ToastProvider to your root layout

```typescript
// src/app/layout.tsx
import { ToastProvider } from "@/components/ui/error-toast";

export default function RootLayout() {
  return (
    <html>
      <body>
        <ToastProvider>
          {/* Your app here */}
        </ToastProvider>
      </body>
    </html>
  );
}
```

### 2. Use validation in a form component

```typescript
import { useFormValidation } from "@/lib/useFormValidation";
import { EventCreateSchema, flagEventQualityIssues } from "@/lib/validation";
import { ValidationSummary, FieldWithError } from "@/components/ui/validation-display";
import { useToast } from "@/components/ui/error-toast";

export function EventCreateForm() {
  const { errors, flags, isValid, validateWithFlags, getFieldError } = useFormValidation();
  const toast = useToast();
  const [form, setForm] = useState({ name: "", client: "", sessions: [] });

  function handleSubmit() {
    const result = validateWithFlags(EventCreateSchema, form, flagEventQualityIssues);
    if (!result.success) {
      toast.error("Fix errors before proceeding", result.errors.map(e => e.message));
      return;
    }

    // Warn about quality flags (but allow save)
    if (flags.some(f => f.severity === "warning")) {
      toast.warning("Review warnings", flags.filter(f => f.severity === "warning").map(f => f.message));
    }

    // Save event
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="space-y-4">
      <ValidationSummary errors={errors} flags={flags} />

      <FieldWithError label="Event Name" error={getFieldError("name")} required>
        <input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full px-3 py-2 border rounded"
        />
      </FieldWithError>

      <button disabled={!isValid} type="submit">
        Create Event
      </button>
    </form>
  );
}
```

### 3. Display errors inline

```typescript
<FieldWithError label="Client Name" error={getFieldError("client")} required>
  <input value={form.client} onChange={...} />
</FieldWithError>
```

---

## Available Schemas

### Event Schemas

```typescript
// Single event session (from EventRec)
SessionSchema: {
  date: futureDate (string, must be > today)
  startTime: "HH:MM" format
  endTime: "HH:MM" format (must be > startTime)
  pax: positive integer
}

// Event creation
EventCreateSchema: {
  name: non-empty string (max 255)
  client: non-empty string (max 255)
  clientPhone?: "10-15 digits only"
  clientEmail?: "valid email format"
  venue: non-empty string (max 255)
  type: non-empty string
  sessions: [SessionSchema...] (min 1)
  approvalStatus?: "Pending Approval" | "Approved"
}

// Event edit (extends create schema)
EventEditSchema extends EventCreateSchema: {
  guaranteed_pax?: positive integer
  quoted_price?: non-negative number
  status?: "Draft" | "Released To Operations" | "Production Started" | "Event Live" | "Completed" | "Closed"
}
```

### Menu & Recipe Schemas

```typescript
// Recipe ingredient
RecipeIngredientSchema: {
  name: non-empty string
  quantity: non-negative number
  unit: non-empty string
  ratePerUnit: non-negative number (₹)
}

// Full recipe
RecipeSchema: {
  menuItemCode: non-empty string
  recipeName: non-empty string
  ingredients: [RecipeIngredientSchema...] (min 1)
  yieldKg: positive number
  costPer100Pax: non-negative number (₹)
}

// Menu item selection in event
EventMenuItemSchema: {
  menuItemId: integer
  menuItemName: non-empty string
  section: non-empty string
  plannedPax: positive integer
  consumptionFactor: 0–100%
  specialInstructions?: string (max 500)
}
```

### Wastage & Inventory Schemas

```typescript
// Wastage recording
EventWastageSchema: {
  eventMenuItemId: integer
  producedQuantity: non-negative number (kg/L)
  consumedQuantity: non-negative number (kg/L)
  wastageCategory: "over_production" | "spoilage" | "plate_waste" | "other"
  wastageReason?: string (max 255)
  actualYield?: non-negative number
}

// Stock transaction
StockTransactionSchema: {
  itemCode: non-empty string
  direction: "IN" | "OUT"
  quantity: positive number
  unit: non-empty string
  unitRate: non-negative number (₹)
}
```

### Settings

```typescript
AppSettingsSchema: {
  defaultCity: non-empty string (city name for weather)
}
```

---

## Business Rule Validators

Functions that check cross-field constraints:

### validateSessionOrder(sessions)
Ensures all sessions have `endTime > startTime`.

**Returns:** `ValidationError[]`

### validateWastageLogic(produced, consumed)
- Ensures `consumed ≤ produced`
- Warns if `wastage% > 50%` (unusually high)

**Returns:** `ValidationError[]`

### validateMenuForEvent(menuItems, eventTotalPax)
- Ensures menu item pax totals match event pax
- Ensures at least one menu item exists

**Returns:** `ValidationError[]`

### validateRecipeCompleteness(ingredients)
Warns if any ingredients are missing cost rates.

**Returns:** `ValidationError[]`

---

## Quality Flags

High-level warnings/suggestions about data quality. Use these to guide users without blocking saves.

### flagEventQualityIssues(event)

Returns flags for:
- **unconfirmed** — Event not approved (warning)
- **low_pax** — Event < 10 pax (info)
- **future_event** — Event within 7 days (warning)

### flagMenuItemQualityIssues(item)

Returns flags for:
- **missing_recipe** — No recipe/costing found (error flag)
- **no_costing** — Recipe incomplete or cost = ₹0 (warning)

### flagWastageQualityIssues(wastage)

Returns flags for:
- **high_wastage** — Wastage > 30% or cost > ₹5000 (warning)
- **unconfirmed** — Not approved by chef/manager (info)

---

## Usage Pattern: Forms

### Step 1: Initialize validation hook

```typescript
const validation = useFormValidation();
```

### Step 2: Validate on submit or blur

```typescript
const handleSubmit = () => {
  // Validate schema + apply quality flags
  const result = validation.validateWithFlags(
    MySchema,
    formData,
    (data) => flagEventQualityIssues(data)
  );

  if (!result.success) {
    // Show errors, block save
    toast.error("Fix errors before continuing", result.errors.map(e => e.message));
    return;
  }

  // Handle warnings separately
  const warnings = validation.flags.filter(f => f.severity === "warning");
  if (warnings.length > 0) {
    // Show toast but allow continue
    toast.warning("Warnings detected", warnings.map(f => f.message));
  }

  // Proceed with save
  saveEvent(formData);
};
```

### Step 3: Display errors inline

```typescript
<FieldWithError
  label="Event Name"
  error={validation.getFieldError("name")}
  required
>
  <input value={form.name} onChange={...} />
</FieldWithError>
```

### Step 4: Show validation summary

```typescript
<ValidationSummary
  errors={validation.errors}
  flags={validation.flags}
  title="Review Issues Before Saving"
/>
```

---

## Error Display

### Toast Notifications

```typescript
const toast = useToast();

// Success (3 sec auto-dismiss)
toast.success("Event created successfully");

// Error (persistent until dismissed)
toast.error("Failed to save event", [
  "Network connection lost",
  "Check internet and try again"
]);

// Warning (5 sec auto-dismiss)
toast.warning("High wastage detected", ["Wastage > 50%"]);

// Info (4 sec auto-dismiss)
toast.info("Event is very soon", ["Only 3 days until date"]);

// Dismiss programmatically
const id = toast.success("Saving...");
// Later:
toast.dismiss(id);

// Clear all
toast.clear();
```

### Inline Errors

```typescript
import { InlineError, FieldWithError } from "@/components/ui/validation-display";

// Simple error display
<InlineError message="Phone number too short" />

// Or wrapped in field container
<FieldWithError label="Phone" error={error}>
  <input type="tel" />
</FieldWithError>
```

### Validation Summary

```typescript
<ValidationSummary
  errors={validation.errors}
  flags={validation.flags}
  title="Please Review"
/>
```

Shows all errors and quality flags in one card, with counts and suggestions.

---

## Forms to Update (Priority)

### High Priority (Critical)
1. **Event Creation** (`src/app/event/new/page.tsx`)
   - Apply `EventCreateSchema`
   - Flag with `flagEventQualityIssues`
   - Show `ValidationSummary` before save

2. **Event Edit Details** (`src/app/event/[id]/tabs/sales-tab.tsx`)
   - Apply `EventEditSchema`
   - Validate name, client, dates, pax

3. **Menu Selection** (event-store.tsx, sales-tab.tsx)
   - Apply `validateMenuForEvent` (pax alignment)
   - Flag with `flagMenuItemQualityIssues` (missing recipes)

4. **Wastage Recording** (production-tab.tsx)
   - Apply `EventWastageSchema`
   - Validate `validateWastageLogic`
   - Flag with `flagWastageQualityIssues`

### Medium Priority
5. **Recipe Creation/Edit** (kitchen/menu-and-recipes.tsx)
   - Apply `RecipeSchema`
   - Validate `validateRecipeCompleteness`

6. **Settings Page** (app/settings/page.tsx)
   - Apply `AppSettingsSchema`

### Low Priority
7. **Stock Transactions** (stores-tab.tsx)
   - Apply `StockTransactionSchema`
   - Validate `direction` and `quantity` > 0

---

## Extending Validation

### Add a new Zod schema

```typescript
// src/lib/validation.ts
export const MySchema = z.object({
  field1: nonEmptyString,
  field2: positiveNumber,
});
```

### Add a new business rule validator

```typescript
export function validateMyRule(data: any): ValidationError[] {
  const errors: ValidationError[] = [];
  if (data.field1 && data.field2 && data.field1 > data.field2) {
    errors.push({
      field: "field1",
      message: "field1 must be less than field2",
      severity: "error",
    });
  }
  return errors;
}
```

### Add a new quality flag function

```typescript
export function flagMyIssues(data: any): DataQualityFlag[] {
  const flags: DataQualityFlag[] = [];
  if (data.riskCondition) {
    flags.push({
      type: "custom_risk",
      field: "myField",
      message: "Something risky detected",
      severity: "warning",
      suggestion: "Consider this approach instead...",
    });
  }
  return flags;
}
```

---

## Flag Types (expandable)

Current flag types:
- `missing_recipe` — Item has no recipe/costing
- `high_wastage` — Wastage exceeds safe levels
- `no_costing` — Missing cost rates
- `future_event` — Event within 7 days
- `unconfirmed` — Waiting for approval/sign-off
- `low_pax` — Event < 10 pax
- `high_cost_variance` — Cost differs from expected (reserved for future)

Add more as needed in `validation.ts`.

---

## Testing Validation

```typescript
import { validate, EventCreateSchema, flagEventQualityIssues } from "@/lib/validation";

const testEvent = {
  name: "Wedding",
  client: "Sharma Family",
  venue: "Hotel Taj",
  type: "Wedding",
  sessions: [
    { date: "2026-07-15", startTime: "18:00", endTime: "22:00", pax: 150 }
  ],
};

const result = validate(EventCreateSchema, testEvent);
console.log(result); // { success: true, data: {...}, errors: [] }

const flags = flagEventQualityIssues(testEvent);
console.log(flags); // [{ type: "future_event", message: "...", ... }]
```

---

## Performance Notes

- Zod validation is fast (< 1ms for typical objects)
- Debounce form input handlers to avoid excessive re-validation (recommend 300ms)
- Validation state updates are local to the component (no extra server calls)
- Toast notifications are portal-rendered (no layout shift)

---

## Next Steps

1. ✅ Created validation framework (this file)
2. ⏳ Apply to Event Creation form (`src/app/event/new/page.tsx`)
3. ⏳ Apply to Event Edit form (sales-tab.tsx)
4. ⏳ Apply to Wastage recording (production-tab.tsx)
5. ⏳ Apply to Menu selection
6. ⏳ Apply to Recipe creation (menu-and-recipes.tsx)

Each application will:
- Add `useFormValidation` hook
- Wrap form with `ValidationSummary`
- Use `FieldWithError` for inputs
- Call `validateWithFlags` on submit
- Display errors via toast

---

*Last updated: 2026-06-29*
