const Product = require("../models/Product");
const Ingredient = require("../models/Ingredient");
const ProductionBatch = require("../models/ProductionBatch");
const asyncHandler = require("../utils/asyncHandler");

const round2 = (n) => Math.round(n * 100) / 100;

async function restoreIngredients(deducted) {
  for (const d of deducted) await Ingredient.updateOne({ _id: d.ingredient }, { $inc: { stock: d.needed } });
}

exports.create = asyncHandler(async (req, res) => {
  const { product: productId, batches } = req.body;

  const product = await Product.findById(productId).populate("recipe.ingredient", "name unit stock costPerUnit");
  if (!product) return res.status(404).json({ error: "Product not found" });

  // A recipe can point at an ingredient that was deleted after the product was created.
  if (product.recipe.some((r) => !r.ingredient)) {
    return res.status(400).json({ error: "This product's recipe uses a deleted ingredient. Fix the recipe first." });
  }

  const needs = product.recipe.map((r) => ({
    ingredient: r.ingredient._id,
    name: r.ingredient.name,
    unit: r.ingredient.unit,
    needed: r.quantity * batches,
    available: r.ingredient.stock,
    costPerUnit: r.ingredient.costPerUnit,
  }));

  // Rule: report every shortage at once, deduct nothing.
  const shortages = needs
    .filter((n) => n.available < n.needed)
    .map((n) => ({ ingredient: n.name, unit: n.unit, needed: n.needed, available: n.available }));
  if (shortages.length > 0) {
    return res.status(400).json({ error: "Insufficient ingredient stock", details: shortages });
  }

  // Guarded deductions: the filter re-checks stock so concurrent requests can't go below zero.
  const deducted = [];
  for (const n of needs) {
    const r = await Ingredient.updateOne(
      { _id: n.ingredient, stock: { $gte: n.needed } },
      { $inc: { stock: -n.needed } }
    );
    if (r.modifiedCount !== 1) {
      await restoreIngredients(deducted);
      return res.status(409).json({ error: "Stock changed during production, please retry" });
    }
    deducted.push(n);
  }

  const unitsProduced = batches * product.unitsPerBatch;
  const totalCost = round2(needs.reduce((s, n) => s + n.needed * n.costPerUnit, 0));
  try {
    await Product.updateOne({ _id: product._id }, { $inc: { stock: unitsProduced } });
    try {
      const batch = await ProductionBatch.create({
        product: product._id,
        productName: product.name,
        batches,
        unitsProduced,
        totalCost,
        costPerUnit: round2(totalCost / unitsProduced),
      });
      return res.status(201).json(batch);
    } catch (err) {
      await Product.updateOne({ _id: product._id }, { $inc: { stock: -unitsProduced } });
      throw err;
    }
  } catch (err) {
    await restoreIngredients(deducted);
    throw err;
  }
});

exports.list = asyncHandler(async (req, res) => {
  res.json(await ProductionBatch.find().sort({ date: -1 }).limit(100));
});
