const mongoose = require("mongoose");

const recipeLineSchema = new mongoose.Schema(
  {
    ingredient: { type: mongoose.Schema.Types.ObjectId, ref: "Ingredient", required: true },
    quantity: { type: Number, required: true, min: 0 }, // per ONE batch, in the ingredient's unit
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    unitsPerBatch: { type: Number, required: true, min: 1 },
    recipe: { type: [recipeLineSchema], validate: (v) => v.length > 0 },
    // Only changed by production (+) and sales (-), never directly through the API.
    stock: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

productSchema.index({ name: 1 }, { unique: true, collation: { locale: "en", strength: 2 } });

module.exports = mongoose.model("Product", productSchema);
