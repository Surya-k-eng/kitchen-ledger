const { useDb, api, makeIngredient, makeProduct } = require("./helpers");
useDb();

describe("owner summary", () => {
  test("is all zeros on an empty database", async () => {
    const res = await api().get("/api/owner/summary");
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ revenue: 0, productionCost: 0, profit: 0, salesCount: 0 });
  });

  test("aggregates revenue, production cost, profit, top products and low stock", async () => {
    const rice = await makeIngredient(); // 10 kg @ 60
    await makeIngredient({ name: "Salt", unit: "g", stock: 100, costPerUnit: 0.1 }); // low: <= 500 g
    const p = await makeProduct(rice._id);
    await api().post("/api/production").send({ product: p._id, batches: 2 }); // cost 240, 100 units
    await api().post("/api/sales").send({ items: [{ product: p._id, quantity: 30 }] }); // revenue 300

    const { body } = await api().get("/api/owner/summary");
    expect(body.revenue).toBe(300);
    expect(body.productionCost).toBe(240);
    expect(body.profit).toBe(60);
    expect(body.salesCount).toBe(1);
    expect(body.topProducts[0]).toMatchObject({ name: "Murukku", unitsSold: 30, revenue: 300 });
    expect(body.lowStockIngredients.map((i) => i.name)).toEqual(["Salt"]);
    expect(body.salesByDay).toHaveLength(1);
  });
});
