const Ingredient = require("../models/Ingredient");
const Product = require("../models/Product");
const Sale = require("../models/Sale");
const ProductionBatch = require("../models/ProductionBatch");
const asyncHandler = require("../utils/asyncHandler");

const round2 = (n) => Math.round((n || 0) * 100) / 100;

// An ingredient counts as "low" at or below this level, per unit type.
const LOW_INGREDIENT = { kg: 2, g: 500, l: 2, ml: 500, pcs: 10 };
const LOW_PRODUCT = 5;

exports.summary = asyncHandler(async (req, res) => {
  // Totals: two $group aggregations.
  const [sales] = await Sale.aggregate([
    { $group: { _id: null, revenue: { $sum: "$total" }, count: { $sum: 1 } } },
  ]);
  const [production] = await ProductionBatch.aggregate([
    { $group: { _id: null, cost: { $sum: "$totalCost" }, units: { $sum: "$unitsProduced" } } },
  ]);

  // Top sellers: unwind each sale's items, then group by product.
  const topProducts = await Sale.aggregate([
    { $unwind: "$items" },
    {
      $group: {
        _id: "$items.product",
        name: { $first: "$items.name" },
        unitsSold: { $sum: "$items.quantity" },
        revenue: { $sum: { $multiply: ["$items.quantity", "$items.price"] } },
      },
    },
    { $sort: { unitsSold: -1 } },
    { $limit: 5 },
    { $project: { _id: 0, name: 1, unitsSold: 1, revenue: 1 } },
  ]);

  // Revenue per day for the last 7 days (including today).
  const since = new Date();
  since.setDate(since.getDate() - 6);
  since.setHours(0, 0, 0, 0);
  const salesByDay = await Sale.aggregate([
    { $match: { date: { $gte: since } } },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
        revenue: { $sum: "$total" },
        sales: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    { $project: { _id: 0, date: "$_id", revenue: 1, sales: 1 } },
  ]);

  const ingredients = await Ingredient.find().sort({ name: 1 });
  const lowStockIngredients = ingredients
    .filter((i) => i.stock <= (LOW_INGREDIENT[i.unit] ?? 0))
    .map((i) => ({ name: i.name, unit: i.unit, stock: i.stock }));
  const lowStockProducts = (await Product.find({ stock: { $lte: LOW_PRODUCT } }).sort({ name: 1 })).map(
    (p) => ({ name: p.name, stock: p.stock })
  );

  const revenue = round2(sales?.revenue);
  const productionCost = round2(production?.cost);
  res.json({
    revenue,
    productionCost,
    profit: round2(revenue - productionCost),
    salesCount: sales?.count ?? 0,
    unitsProduced: production?.units ?? 0,
    topProducts: topProducts.map((t) => ({ ...t, revenue: round2(t.revenue) })),
    salesByDay: salesByDay.map((d) => ({ ...d, revenue: round2(d.revenue) })),
    lowStockIngredients,
    lowStockProducts,
  });
});
