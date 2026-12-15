const mongoose = require("mongoose");

// Name and costs are copied in at production time so history stays correct later.
const productionBatchSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    productName: { type: String, required: true },
    batches: { type: Number, required: true, min: 1 },
    unitsProduced: { type: Number, required: true, min: 1 },
    totalCost: { type: Number, required: true, min: 0 },
    costPerUnit: { type: Number, required: true, min: 0 },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ProductionBatch", productionBatchSchema);
