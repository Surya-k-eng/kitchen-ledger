const { z } = require("zod");

// Rules for what a client is allowed to send. Checked BEFORE the database is touched.
const base = z.strictObject({
  name: z.string().trim().min(1, "name is required").max(80),
  unit: z.enum(["kg", "g", "l", "ml", "pcs"]),
  stock: z.number().min(0, "stock cannot be negative").max(1_000_000),
  costPerUnit: z.number().min(0, "costPerUnit cannot be negative").max(1_000_000),
});

exports.createIngredient = base;

// For PATCH: every field optional, but at least one must be present.
exports.updateIngredient = base
  .partial()
  .refine((o) => Object.keys(o).length > 0, { message: "Provide at least one field" });
