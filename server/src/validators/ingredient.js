const { z } = require("zod");

const base = z.strictObject({
  name: z.string().trim().min(1, "name is required").max(80),
  unit: z.enum(["kg", "g", "l", "ml", "pcs"], { message: "unit must be one of kg, g, l, ml, pcs" }),
  stock: z.number({ message: "stock must be a number" }).min(0, "stock cannot be negative"),
  costPerUnit: z.number({ message: "costPerUnit must be a number" }).min(0, "costPerUnit cannot be negative"),
});

exports.createIngredient = base;
exports.updateIngredient = base
  .partial()
  .refine((o) => Object.keys(o).length > 0, { message: "send at least one field to update" });
