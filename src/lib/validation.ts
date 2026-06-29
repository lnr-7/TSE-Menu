import { z } from "zod";

// ─────────────────────────────────────────────────────────────
// Primitive Validators
// ─────────────────────────────────────────────────────────────

export const nonEmptyString = z
  .string()
  .min(1, "Required")
  .max(255, "Too long (max 255 chars)")
  .transform((v) => v.trim());

export const positiveNumber = z
  .number()
  .min(1, "Must be at least 1")
  .finite("Must be a valid number");

export const nonNegativeNumber = z
  .number()
  .min(0, "Cannot be negative")
  .finite("Must be a valid number");

export const percentage = z
  .number()
  .min(0, "Cannot be negative")
  .max(100, "Cannot exceed 100%")
  .finite("Must be a valid number");

export const futureDate = z
  .string()
  .refine((d) => new Date(d) > new Date(), "Event date must be in the future");

export const phoneNumber = z
  .string()
  .min(10, "Phone number too short")
  .max(15, "Phone number too long")
  .regex(/^\d+$/, "Phone number must contain only digits");

export const emailAddress = z
  .string()
  .email("Invalid email address")
  .max(254, "Email too long");

// ─────────────────────────────────────────────────────────────
// Domain Schemas
// ─────────────────────────────────────────────────────────────

// Event session (from EventRec)
export const SessionSchema = z.object({
  date: futureDate,
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Use HH:MM format"),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, "Use HH:MM format"),
  pax: positiveNumber,
});

// Event ledger (pricing)
export const EventLedgerSchema = z.object({
  sellingPricePerPax: nonNegativeNumber,
  costPerPax: nonNegativeNumber,
});

// Menu item selection
export const EventMenuItemSchema = z.object({
  menuItemId: z.number().int(),
  menuItemName: nonEmptyString,
  section: nonEmptyString,
  plannedPax: positiveNumber,
  consumptionFactor: percentage,
  specialInstructions: z.string().max(500, "Too long").optional(),
});

// Wastage recording
export const EventWastageSchema = z.object({
  eventMenuItemId: z.number().int(),
  producedQuantity: nonNegativeNumber.describe("kg or litres"),
  consumedQuantity: nonNegativeNumber.describe("kg or litres"),
  wastageCategory: z.enum(["over_production", "spoilage", "plate_waste", "other"]),
  wastageReason: z.string().max(255, "Too long").optional(),
  actualYield: nonNegativeNumber.optional(),
});

// Recipe costing
export const RecipeIngredientSchema = z.object({
  name: nonEmptyString,
  quantity: nonNegativeNumber,
  unit: nonEmptyString,
  ratePerUnit: nonNegativeNumber,
});

export const RecipeSchema = z.object({
  menuItemCode: nonEmptyString,
  recipeName: nonEmptyString,
  ingredients: z.array(RecipeIngredientSchema).min(1, "Add at least one ingredient"),
  yieldKg: positiveNumber,
  costPer100Pax: nonNegativeNumber,
});

// Stock transaction
export const StockTransactionSchema = z.object({
  itemCode: nonEmptyString,
  direction: z.enum(["IN", "OUT"]),
  quantity: positiveNumber,
  unit: nonEmptyString,
  unitRate: nonNegativeNumber,
});

// ─────────────────────────────────────────────────────────────
// Full Event Creation/Edit
// ─────────────────────────────────────────────────────────────

export const EventCreateSchema = z.object({
  name: nonEmptyString,
  client: nonEmptyString,
  clientPhone: phoneNumber.optional(),
  clientEmail: emailAddress.optional(),
  venue: nonEmptyString,
  type: nonEmptyString,
  sessions: z.array(SessionSchema).min(1, "Add at least one session"),
  approvalStatus: z.enum(["Pending Approval", "Approved"]).optional(),
});

export const EventEditSchema = EventCreateSchema.extend({
  guaranteed_pax: positiveNumber.optional(),
  quoted_price: nonNegativeNumber.optional(),
  status: z.enum(["Draft", "Released To Operations", "Production Started", "Event Live", "Completed", "Closed"]).optional(),
});

// Settings
export const AppSettingsSchema = z.object({
  defaultCity: nonEmptyString.describe("City name for weather queries"),
});

// ─────────────────────────────────────────────────────────────
// Validation Error Type
// ─────────────────────────────────────────────────────────────

export type ValidationError = {
  field: string;
  message: string;
  severity: "error" | "warning";
};

export type ValidationResult<T> = {
  success: boolean;
  data?: T;
  errors: ValidationError[];
};

export function validate<T>(schema: z.ZodSchema, data: unknown): ValidationResult<T> {
  const result = schema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data as T, errors: [] };
  }
  const errors = result.error.issues.map((issue) => ({
    field: issue.path.join(".") || "root",
    message: issue.message,
    severity: "error" as const,
  }));
  return { success: false, errors };
}

// ─────────────────────────────────────────────────────────────
// Business Rule Validators (cross-field, context-aware)
// ─────────────────────────────────────────────────────────────

export function validateSessionOrder(sessions: Array<{ date: string; startTime: string; endTime: string }>): ValidationError[] {
  const errors: ValidationError[] = [];

  for (let i = 0; i < sessions.length; i++) {
    const session = sessions[i];
    const [startHour, startMin] = session.startTime.split(":").map(Number);
    const [endHour, endMin] = session.endTime.split(":").map(Number);
    const startMins = startHour * 60 + startMin;
    const endMins = endHour * 60 + endMin;

    if (endMins <= startMins) {
      errors.push({
        field: `sessions[${i}].endTime`,
        message: "End time must be after start time",
        severity: "error",
      });
    }
  }

  return errors;
}

export function validateWastageLogic(produced: number, consumed: number): ValidationError[] {
  const errors: ValidationError[] = [];

  if (consumed > produced) {
    errors.push({
      field: "consumedQuantity",
      message: `Cannot exceed produced quantity (${produced})`,
      severity: "error",
    });
  }

  const wastagePercent = ((produced - consumed) / produced) * 100;
  if (wastagePercent > 50) {
    errors.push({
      field: "wastage",
      message: `Wastage is ${wastagePercent.toFixed(1)}% — unusually high, confirm?`,
      severity: "warning",
    });
  }

  return errors;
}

export function validateMenuForEvent(
  menuItems: Array<{ menuItemId: number; plannedPax: number }>,
  eventTotalPax: number
): ValidationError[] {
  const errors: ValidationError[] = [];

  const totalMenuPax = menuItems.reduce((sum, item) => sum + item.plannedPax, 0);
  if (totalMenuPax !== eventTotalPax) {
    errors.push({
      field: "menu",
      message: `Menu pax total (${totalMenuPax}) doesn't match event pax (${eventTotalPax})`,
      severity: "warning",
    });
  }

  if (menuItems.length === 0) {
    errors.push({
      field: "menu",
      message: "Event must have at least one menu item",
      severity: "error",
    });
  }

  return errors;
}

export function validateRecipeCompleteness(ingredients: Array<{ ratePerUnit: number }>): ValidationError[] {
  const errors: ValidationError[] = [];

  const missingRates = ingredients.filter((ing) => ing.ratePerUnit === 0);
  if (missingRates.length > 0) {
    errors.push({
      field: "ingredients",
      message: `${missingRates.length} ingredient(s) missing cost rates — cost calculation will be incomplete`,
      severity: "warning",
    });
  }

  return errors;
}

// ─────────────────────────────────────────────────────────────
// Flag Conditions (high-level data quality checks)
// ─────────────────────────────────────────────────────────────

export type DataQualityFlag = {
  type: "missing_recipe" | "high_wastage" | "no_costing" | "future_event" | "unconfirmed" | "low_pax" | "high_cost_variance";
  field: string;
  message: string;
  severity: "info" | "warning" | "error";
  suggestion?: string;
};

export function flagEventQualityIssues(event: {
  status?: string;
  approvalStatus?: string;
  guaranteed_pax?: number;
  quoted_price?: number;
  date?: string;
}): DataQualityFlag[] {
  const flags: DataQualityFlag[] = [];

  if (event.status === "Draft" && event.approvalStatus !== "Approved") {
    flags.push({
      type: "unconfirmed",
      field: "event.approvalStatus",
      message: "Event is not approved yet",
      severity: "warning",
      suggestion: "Send to management for approval before releasing to operations",
    });
  }

  if (event.guaranteed_pax && event.guaranteed_pax < 10) {
    flags.push({
      type: "low_pax",
      field: "event.guaranteed_pax",
      message: `Very small event (${event.guaranteed_pax} pax) — confirm minimum charge applies`,
      severity: "info",
    });
  }

  if (event.date) {
    const daysUntil = Math.floor((new Date(event.date).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    if (daysUntil < 7) {
      flags.push({
        type: "future_event",
        field: "event.date",
        message: `Event is in ${daysUntil} days — tight turnaround`,
        severity: "warning",
        suggestion: "Ensure kitchen and stores have confirmed availability",
      });
    }
  }

  return flags;
}

export function flagMenuItemQualityIssues(item: {
  menuItemId: number;
  hasRecipe?: boolean;
  recipeComplete?: boolean;
  costPer100Pax?: number;
}): DataQualityFlag[] {
  const flags: DataQualityFlag[] = [];

  if (!item.hasRecipe) {
    flags.push({
      type: "missing_recipe",
      field: `menuItem[${item.menuItemId}].recipe`,
      message: "No recipe/costing found for this menu item",
      severity: "error",
      suggestion: "Create a recipe before using this item in events",
    });
  }

  if (item.recipeComplete === false) {
    flags.push({
      type: "no_costing",
      field: `menuItem[${item.menuItemId}].recipe.ingredients`,
      message: "Some ingredients in the recipe are missing cost rates",
      severity: "warning",
      suggestion: "Update ingredient costs in the recipe to ensure accurate event pricing",
    });
  }

  if (item.costPer100Pax === 0) {
    flags.push({
      type: "no_costing",
      field: `menuItem[${item.menuItemId}].cost`,
      message: "Cost is ₹0 — pricing will be incomplete",
      severity: "error",
    });
  }

  return flags;
}

export function flagWastageQualityIssues(wastage: {
  wastagePercentage?: number;
  costValue?: number;
  approvalStatus?: string;
}): DataQualityFlag[] {
  const flags: DataQualityFlag[] = [];

  if (wastage.wastagePercentage && wastage.wastagePercentage > 30) {
    flags.push({
      type: "high_wastage",
      field: "wastage.percentage",
      message: `Wastage is ${wastage.wastagePercentage.toFixed(1)}% — significantly high`,
      severity: "warning",
      suggestion: "Review production process or menu item portion sizing",
    });
  }

  if (wastage.costValue && wastage.costValue > 5000) {
    flags.push({
      type: "high_wastage",
      field: "wastage.cost",
      message: `Wastage cost ₹${wastage.costValue} is very high`,
      severity: "warning",
      suggestion: "Investigate root cause and document for management review",
    });
  }

  if (wastage.approvalStatus !== "approved") {
    flags.push({
      type: "unconfirmed",
      field: "wastage.approvalStatus",
      message: "Wastage record is not approved",
      severity: "info",
      suggestion: "Chef/Manager sign-off required",
    });
  }

  return flags;
}
