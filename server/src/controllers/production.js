const Product = require("../models/Product");
const Ingredient = require("../models/Ingredient");
const ProductionBatch = require("../models/ProductionBatch");
const asyncHandler = require("../utils/asyncHandler");

const round2 = (n) => Math.round(n * 100) / 100;

// Put back ingredient stock that was already taken (used if a later step fails).
async function restore(deducted) {
  for (const d of deducted) {
    await Ingredient.updateOne({ _id: d.ingredient }, { $inc: { stock: d.quantity } });
  }
}

exports.create = asyncHandler(async (req, res) => {
  const { product: productId, batches } = req.body;

  const product = await Product.findById(productId).populate("recipe.ingredient");
  if (!product) return res.status(404).json({ error: "Product not found" });
  if (product.recipe.some((r) => !r.ingredient)) {
    return res.status(400).json({ error: "Recipe references an ingredient that no longer exists" });
  }

  // What this production run needs, per ingredient.
  const needs = product.recipe.map((r) => ({
    ingredient: r.ingredient._id,
    name: r.ingredient.name,
    unit: r.ingredient.unit,
    costPerUnit: r.ingredient.costPerUnit,
    available: r.ingredient.stock,
    quantity: r.quantity * batches,
  }));

  // Rule: fail if any ingredient is short. Report every shortage at once.
  const shortages = needs
    .filter((n) => n.available < n.quantity)
    .map((n) => ({ ingredient: n.name, unit: n.unit, needed: n.quantity, available: n.available }));
  if (shortages.length > 0) {
    return res.status(400).json({ error: "Insufficient ingredient stock", details: shortages });
  }

  // Deduct each ingredient with a guarded update: it only applies if enough stock is
  // STILL there, so two requests at the same moment cannot push stock below zero.
  const deducted = [];
  for (const n of needs) {
    const result = await Ingredient.updateOne(
      { _id: n.ingredient, stock: { $gte: n.quantity } },
      { $inc: { stock: -n.quantity } }
    );
    if (result.modifiedCount !== 1) {
      await restore(deducted);
      return res.status(409).json({ error: "Stock changed while producing, please retry" });
    }
    deducted.push(n);
  }

  const unitsProduced = product.unitsPerBatch * batches;
  const totalCost = round2(needs.reduce((s, n) => s + n.quantity * n.costPerUnit, 0));

  try {
    await Product.updateOne({ _id: product._id }, { $inc: { stock: unitsProduced } });
    const batch = await ProductionBatch.create({
      product: product._id,
      productName: product.name,
      batches,
      unitsProduced,
      totalCost,
      costPerUnit: round2(totalCost / unitsProduced),
      ingredientsUsed: needs.map(({ ingredient, name, unit, quantity, costPerUnit }) => ({
        ingredient, name, unit, quantity, costPerUnit,
      })),
    });
    res.status(201).json(batch);
  } catch (err) {
    await restore(deducted);
    await Product.updateOne({ _id: product._id }, { $inc: { stock: -unitsProduced } });
    throw err;
  }
});

exports.list = asyncHandler(async (req, res) => {
  res.json(await ProductionBatch.find().sort({ date: -1 }));
});
