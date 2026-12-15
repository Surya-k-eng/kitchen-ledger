const mongoose = require("mongoose");

// One production run. Ingredient names/costs are copied in (a snapshot) so the
// history stays correct even if prices change or an ingredient is deleted later.
const usedSchema = new mongoose.Schema(
  {
    ingredient: { type: mongoose.Schema.Types.ObjectId, ref: "Ingredient" },
    name: String,
    unit: String,
    quantity: Number,
    costPerUnit: Number,
  },
  { _id: false }
);

const productionBatchSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    productName: { type: String, required: true },
    batches: { type: Number, required: true, min: 1 },
    unitsProduced: { type: Number, required: true, min: 1 },
    totalCost: { type: Number, required: true, min: 0 },
    costPerUnit: { type: Number, required: true, min: 0 },
    ingredientsUsed: { type: [usedSchema], default: [] },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ProductionBatch", productionBatchSchema);
