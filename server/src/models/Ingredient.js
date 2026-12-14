const mongoose = require("mongoose");

// One raw material the kitchen buys and uses (rice flour, oil, sugar...).
const ingredientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    unit: { type: String, required: true, enum: ["kg", "g", "l", "ml", "pcs"] },
    stock: { type: Number, required: true, min: 0, default: 0 },
    costPerUnit: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Ingredient", ingredientSchema);
