const { z } = require("zod");

const item = z.strictObject({
  product: z.string().regex(/^[0-9a-fA-F]{24}$/, "must be a valid id"),
  quantity: z
    .number()
    .int("quantity must be a whole number")
    .positive("quantity must be greater than 0")
    .max(100_000),
});

// Note: the client never sends a price. The server uses the product's current price.
exports.createSale = z.strictObject({
  items: z
    .array(item)
    .min(1, "a sale needs at least one item")
    .refine((items) => new Set(items.map((i) => i.product)).size === items.length, {
      message: "each product can appear only once per sale",
    }),
});
