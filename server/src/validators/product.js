const { z } = require("zod");

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "must be a valid id");

const recipeItem = z.strictObject({
  ingredient: objectId,
  quantity: z.number().positive("quantity must be greater than 0").max(1_000_000),
});

const recipe = z
  .array(recipeItem)
  .min(1, "recipe needs at least one ingredient")
  .refine((items) => new Set(items.map((i) => i.ingredient)).size === items.length, {
    message: "recipe cannot list the same ingredient twice",
  });

const base = z.strictObject({
  name: z.string().trim().min(1, "name is required").max(80),
  price: z.number().min(0, "price cannot be negative").max(1_000_000),
  unitsPerBatch: z.number().int("unitsPerBatch must be a whole number").min(1).max(100_000),
  recipe,
});

exports.createProduct = base;
exports.updateProduct = base
  .partial()
  .refine((o) => Object.keys(o).length > 0, { message: "Provide at least one field" });
