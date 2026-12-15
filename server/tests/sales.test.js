const { useDb, api, makeIngredient, makeProduct } = require("./helpers");
useDb();

async function stockedProduct() {
  const rice = await makeIngredient();
  const p = await makeProduct(rice._id);
  await api().post("/api/production").send({ product: p._id, batches: 2 }); // 100 units
  return p;
}
const productStock = async (id) => (await api().get("/api/products")).body.find((x) => x._id === id).stock;

describe("sales", () => {
  test("records a sale, deducts product stock, total uses the server price", async () => {
    const p = await stockedProduct();
    const res = await api().post("/api/sales").send({ items: [{ product: p._id, quantity: 30 }] });
    expect(res.status).toBe(201);
    expect(res.body.total).toBe(300); // 30 x 10
    expect(await productStock(p._id)).toBe(70);
  });

  test("rejects overselling with 400 and changes nothing", async () => {
    const p = await stockedProduct();
    const res = await api().post("/api/sales").send({ items: [{ product: p._id, quantity: 101 }] });
    expect(res.status).toBe(400);
    expect(res.body.details[0]).toMatchObject({ product: "Murukku", needed: 101, available: 100 });
    expect(await productStock(p._id)).toBe(100);
    expect((await api().get("/api/sales")).body).toHaveLength(0);
  });

  test("rejects zero or negative quantity, a duplicate product line, and a price field", async () => {
    const p = await stockedProduct();
    expect((await api().post("/api/sales").send({ items: [{ product: p._id, quantity: 0 }] })).status).toBe(400);
    expect((await api().post("/api/sales").send({ items: [{ product: p._id, quantity: -2 }] })).status).toBe(400);
    expect((await api().post("/api/sales").send({ items: [{ product: p._id, quantity: 1 }, { product: p._id, quantity: 2 }] })).status).toBe(400);
    expect((await api().post("/api/sales").send({ items: [{ product: p._id, quantity: 1, price: 1 }] })).status).toBe(400);
  });

  test("unknown product is 400", async () => {
    const res = await api().post("/api/sales").send({ items: [{ product: "aaaaaaaaaaaaaaaaaaaaaaaa", quantity: 1 }] });
    expect(res.status).toBe(400);
  });
});
