const mongoose = require("mongoose");

const recipeItemSchema = new mongoose.Schema(
  {
    ingredient: { type: mongoose.Schema.Types.ObjectId, ref: "Ingredient", required: true },
    quantity: { type: Number, required: true, min: 0 }, // per batch, in the ingredient's unit
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, default: 0, min: 0 }, // changed only by production and sales
    unitsPerBatch: { type: Number, required: true, min: 1 },
    recipe: { type: [recipeItemSchema], default: [] },
  },
  { timestamps: true }
);

productSchema.index({ name: 1 }, { unique: true, collation: { locale: "en", strength: 2 } });

module.exports = mongoose.model("Product", productSchema);
