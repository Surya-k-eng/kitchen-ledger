const { z } = require("zod");

const id = z.string().regex(/^[0-9a-fA-F]{24}$/, "must be a valid id");

const line = z.strictObject({
  ingredient: id,
  quantity: z.number({ message: "quantity must be a number" }).positive("quantity must be greater than 0"),
});

const recipe = z
  .array(line)
  .min(1, "a recipe needs at least one ingredient")
  .refine((r) => new Set(r.map((l) => l.ingredient)).size === r.length, {
    message: "each ingredient can appear only once in a recipe",
  });

// No "stock" here on purpose: strict objects reject it, so stock only moves via production and sales.
const base = z.strictObject({
  name: z.string().trim().min(1, "name is required").max(80),
  price: z.number({ message: "price must be a number" }).min(0, "price cannot be negative"),
  unitsPerBatch: z
    .number({ message: "unitsPerBatch must be a number" })
    .int("unitsPerBatch must be a whole number")
    .positive("unitsPerBatch must be greater than 0"),
  recipe,
});

exports.createProduct = base;
exports.updateProduct = base
  .partial()
  .refine((o) => Object.keys(o).length > 0, { message: "send at least one field to update" });
