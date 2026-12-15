const Product = require("../models/Product");
const Sale = require("../models/Sale");
const asyncHandler = require("../utils/asyncHandler");

const round2 = (n) => Math.round(n * 100) / 100;

async function restore(deducted) {
  for (const d of deducted) {
    await Product.updateOne({ _id: d.product }, { $inc: { stock: d.quantity } });
  }
}

exports.create = asyncHandler(async (req, res) => {
  const { items } = req.body;

  const ids = items.map((i) => i.product);
  const products = await Product.find({ _id: { $in: ids } });
  if (products.length !== ids.length) {
    return res.status(400).json({ error: "One or more products do not exist" });
  }
  const byId = new Map(products.map((p) => [String(p._id), p]));

  const lines = items.map((i) => {
    const p = byId.get(i.product);
    return { product: p._id, name: p.name, quantity: i.quantity, price: p.price, available: p.stock };
  });

  // Rule: never sell more than we have. Report every shortage at once.
  const shortages = lines
    .filter((l) => l.available < l.quantity)
    .map((l) => ({ product: l.name, needed: l.quantity, available: l.available }));
  if (shortages.length > 0) {
    return res.status(400).json({ error: "Insufficient product stock", details: shortages });
  }

  // Guarded deduction: only applies if enough stock is still there.
  const deducted = [];
  for (const l of lines) {
    const r = await Product.updateOne(
      { _id: l.product, stock: { $gte: l.quantity } },
      { $inc: { stock: -l.quantity } }
    );
    if (r.modifiedCount !== 1) {
      await restore(deducted);
      return res.status(409).json({ error: "Stock changed while selling, please retry" });
    }
    deducted.push(l);
  }

  try {
    const sale = await Sale.create({
      items: lines.map(({ product, name, quantity, price }) => ({ product, name, quantity, price })),
      total: round2(lines.reduce((s, l) => s + l.price * l.quantity, 0)),
    });
    res.status(201).json(sale);
  } catch (err) {
    await restore(deducted);
    throw err;
  }
});

exports.list = asyncHandler(async (req, res) => {
  res.json(await Sale.find().sort({ date: -1 }).limit(100));
});
