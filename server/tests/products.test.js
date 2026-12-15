const { useDb, api, makeIngredient, makeProduct } = require("./helpers");
useDb();

describe("products", () => {
  test("computes cost per batch, cost per unit and margin from the recipe", async () => {
    const rice = await makeIngredient(); // 60 per kg
    const p = await makeProduct(rice._id); // 2 kg per batch, 50 units, price 10
    expect(p.costPerBatch).toBe(120);
    expect(p.costPerUnit).toBe(2.4);
    expect(p.marginPerUnit).toBe(7.6);
    expect(p.stock).toBe(0);
  });

  test("rejects a recipe with an ingredient that does not exist", async () => {
    const res = await api()
      .post("/api/products")
      .send({ name: "Ghost", price: 5, unitsPerBatch: 10, recipe: [{ ingredient: "aaaaaaaaaaaaaaaaaaaaaaaa", quantity: 1 }] });
    expect(res.status).toBe(400);
  });

  test("cannot set stock directly", async () => {
    const rice = await makeIngredient();
    const res = await api()
      .post("/api/products")
      .send({ name: "X", price: 5, unitsPerBatch: 10, stock: 99, recipe: [{ ingredient: rice._id, quantity: 1 }] });
    expect(res.status).toBe(400);
  });

  test("rejects an empty recipe and a repeated ingredient", async () => {
    const rice = await makeIngredient();
    const empty = await api().post("/api/products").send({ name: "X", price: 5, unitsPerBatch: 10, recipe: [] });
    const dup = await api()
      .post("/api/products")
      .send({ name: "Y", price: 5, unitsPerBatch: 10, recipe: [{ ingredient: rice._id, quantity: 1 }, { ingredient: rice._id, quantity: 2 }] });
    expect(empty.status).toBe(400);
    expect(dup.status).toBe(400);
  });

  test("capacity: how many batches current stock allows, and what limits it", async () => {
    const rice = await makeIngredient({ stock: 7 }); // 7 / 2 = 3 whole batches
    await makeProduct(rice._id);
    const res = await api().get("/api/products/capacity");
    expect(res.status).toBe(200);
    expect(res.body[0]).toMatchObject({ name: "Murukku", maxBatches: 3, maxUnits: 150, limitingIngredient: "Rice" });
  });
});
