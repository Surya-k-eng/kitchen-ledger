const { useDb, api, makeIngredient } = require("./helpers");
useDb();

describe("ingredients", () => {
  test("creates and lists an ingredient", async () => {
    const res = await api().post("/api/ingredients").send({ name: "Rice", unit: "kg", stock: 10, costPerUnit: 60 });
    expect(res.status).toBe(201);
    const list = await api().get("/api/ingredients");
    expect(list.body).toHaveLength(1);
  });

  test("rejects negative stock with 400", async () => {
    const res = await api().post("/api/ingredients").send({ name: "Bad", unit: "kg", stock: -5, costPerUnit: 10 });
    expect(res.status).toBe(400);
    expect(res.body.details[0].field).toBe("stock");
  });

  test("rejects unknown fields (typos) with 400", async () => {
    const res = await api().post("/api/ingredients").send({ name: "Sugar", unit: "kg", stok: 5, stock: 1, costPerUnit: 40 });
    expect(res.status).toBe(400);
  });

  test("rejects a duplicate name that differs only by case with 409", async () => {
    await makeIngredient({ name: "Rice" });
    const res = await api().post("/api/ingredients").send({ name: "rice", unit: "kg", stock: 1, costPerUnit: 1 });
    expect(res.status).toBe(409);
  });

  test("invalid id is 400, unknown id is 404", async () => {
    expect((await api().patch("/api/ingredients/abc").send({ stock: 1 })).status).toBe(400);
    expect((await api().patch("/api/ingredients/aaaaaaaaaaaaaaaaaaaaaaaa").send({ stock: 1 })).status).toBe(404);
  });

  test("updates and deletes", async () => {
    const i = await makeIngredient();
    const upd = await api().patch(`/api/ingredients/${i._id}`).send({ stock: 25 });
    expect(upd.body.stock).toBe(25);
    expect((await api().delete(`/api/ingredients/${i._id}`)).status).toBe(204);
  });

  test("malformed JSON gives a clean 400", async () => {
    const res = await api().post("/api/ingredients").set("Content-Type", "application/json").send("{bad");
    expect(res.status).toBe(400);
  });
});
