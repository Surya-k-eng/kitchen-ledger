const mongoose = require("mongoose");

// One raw material the kitchen buys and uses (rice flour, oil, sugar...).
const ingredientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    unit: { type: String, required: true, enum: ["kg", "g", "l", "ml", "pcs"] },
    stock: { type: Number, required: true, min: 0, default: 0 },
    costPerUnit: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

ingredientSchema.index(
  { name: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } }
);

module.exports = mongoose.model("Ingredient", ingredientSchema);
