const { z } = require("zod");

exports.createBatch = z.strictObject({
  product: z.string().regex(/^[0-9a-fA-F]{24}$/, "must be a valid id"),
  batches: z
    .number({ message: "batches must be a number" })
    .int("batches must be a whole number")
    .positive("batches must be greater than 0")
    .max(10_000),
});
