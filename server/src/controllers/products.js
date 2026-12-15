const Product = require("../models/Product");
const Ingredient = require("../models/Ingredient");
const asyncHandler = require("../utils/asyncHandler");

const POPULATE = ["recipe.ingredient", "name unit costPerUnit"];
const round2 = (n) => Math.round(n * 100) / 100;

// Adds computed costs. Needs recipe.ingredient populated.
function withCost(doc) {
  const p = doc.toObject();
  const batchCost = p.recipe.reduce(
    (sum, r) => sum + r.quantity * (r.ingredient?.costPerUnit ?? 0),
    0
  );
  p.costPerBatch = round2(batchCost);
  p.costPerUnit = round2(batchCost / p.unitsPerBatch);
  p.marginPerUnit = round2(p.price - p.costPerUnit);
  return p;
}

async function assertIngredientsExist(recipe) {
  if (!recipe) return;
  const ids = recipe.map((r) => r.ingredient);
  const found = await Ingredient.countDocuments({ _id: { $in: ids } });
  if (found !== ids.length) {
    const err = new Error("One or more recipe ingredients do not exist");
    err.status = 400;
    throw err;
  }
}

exports.list = asyncHandler(async (req, res) => {
  const products = await Product.find().sort({ name: 1 }).populate(...POPULATE);
  res.json(products.map(withCost));
});

// "What can I make now?" For each product: how many whole batches the current
// ingredient stock allows, and which ingredient runs out first.
exports.capacity = asyncHandler(async (req, res) => {
  const products = await Product.find().sort({ name: 1 }).populate("recipe.ingredient", "name unit stock");
  res.json(
    products.map((p) => {
      let max = Infinity;
      let limiting = null;
      for (const r of p.recipe) {
        if (!r.ingredient) {
          max = 0;
          limiting = "(deleted ingredient)";
          break;
        }
        const batches = Math.floor(r.ingredient.stock / r.quantity + 1e-9);
        if (batches < max) {
          max = batches;
          limiting = r.ingredient.name;
        }
      }
      if (!Number.isFinite(max)) max = 0;
      return {
        product: p._id,
        name: p.name,
        maxBatches: max,
        maxUnits: max * p.unitsPerBatch,
        limitingIngredient: limiting,
      };
    })
  );
});

exports.getOne = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate(...POPULATE);
  if (!product) return res.status(404).json({ error: "Product not found" });
  res.json(withCost(product));
});

exports.create = asyncHandler(async (req, res) => {
  await assertIngredientsExist(req.body.recipe);
  const created = await Product.create(req.body);
  const product = await Product.findById(created._id).populate(...POPULATE);
  res.status(201).json(withCost(product));
});

exports.update = asyncHandler(async (req, res) => {
  await assertIngredientsExist(req.body.recipe);
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate(...POPULATE);
  if (!product) return res.status(404).json({ error: "Product not found" });
  res.json(withCost(product));
});

exports.remove = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });
  res.status(204).end();
});
