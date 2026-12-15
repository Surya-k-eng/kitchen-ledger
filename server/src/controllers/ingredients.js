const Ingredient = require("../models/Ingredient");
const asyncHandler = require("../utils/asyncHandler");

const notFound = (res) => res.status(404).json({ error: "Ingredient not found" });

exports.list = asyncHandler(async (req, res) => {
  res.json(await Ingredient.find().sort({ name: 1 }));
});

exports.create = asyncHandler(async (req, res) => {
  res.status(201).json(await Ingredient.create(req.body));
});

exports.update = asyncHandler(async (req, res) => {
  const ingredient = await Ingredient.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!ingredient) return notFound(res);
  res.json(ingredient);
});

exports.remove = asyncHandler(async (req, res) => {
  const ingredient = await Ingredient.findByIdAndDelete(req.params.id);
  if (!ingredient) return notFound(res);
  res.status(204).end();
});
