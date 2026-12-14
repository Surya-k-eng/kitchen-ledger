const Ingredient = require("../models/Ingredient");
const asyncHandler = require("../utils/asyncHandler");

exports.list = asyncHandler(async (req, res) => {
  res.json(await Ingredient.find().sort({ name: 1 }));
});

exports.create = asyncHandler(async (req, res) => {
  const ingredient = await Ingredient.create(req.body);
  res.status(201).json(ingredient);
});

exports.update = asyncHandler(async (req, res) => {
  const ingredient = await Ingredient.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!ingredient) return res.status(404).json({ error: "Ingredient not found" });
  res.json(ingredient);
});

exports.remove = asyncHandler(async (req, res) => {
  const ingredient = await Ingredient.findByIdAndDelete(req.params.id);
  if (!ingredient) return res.status(404).json({ error: "Ingredient not found" });
  res.status(204).end();
});
