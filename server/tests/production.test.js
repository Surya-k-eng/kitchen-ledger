const { useDb, api, makeIngredient, makeProduct } = require("./helpers");
useDb();

const stockOf = async (path, id) => (await api().get(path)).body.find((x) => x._id === id).stock;

describe("production", () => {
  test("deducts ingredients, adds product stock, records cost", async () => {
    const rice = await makeIngredient(); // 10 kg @ 60
    const p = await makeProduct(rice._id);
    const res = await api().post("/api/production").send({ product: p._id, batches: 2 });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ unitsProduced: 100, totalCost: 240, costPerUnit: 2.4 });
    expect(await stockOf("/api/ingredients", rice._id)).toBe(6);
    expect(await stockOf("/api/products", p._id)).toBe(100);
  });

  test("fails with 400 when ingredient stock is short, and changes nothing", async () => {
    const rice = await makeIngredient({ stock: 3 });
    const p = await makeProduct(rice._id);
    const res = await api().post("/api/production").send({ product: p._id, batches: 2 }); // needs 4
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/insufficient/i);
    expect(res.body.details[0]).toMatchObject({ ingredient: "Rice", needed: 4, available: 3 });
    expect(await stockOf("/api/ingredients", rice._id)).toBe(3);
    expect(await stockOf("/api/products", p._id)).toBe(0);
    expect((await api().get("/api/production")).body).toHaveLength(0);
  });

  test("rejects zero, fractional and missing batches", async () => {
    const rice = await makeIngredient();
    const p = await makeProduct(rice._id);
    for (const batches of [0, -1, 1.5]) {
      expect((await api().post("/api/production").send({ product: p._id, batches })).status).toBe(400);
    }
  });

  test("unknown product is 404", async () => {
    const res = await api().post("/api/production").send({ product: "aaaaaaaaaaaaaaaaaaaaaaaa", batches: 1 });
    expect(res.status).toBe(404);
  });
});
