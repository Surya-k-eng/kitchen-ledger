const mongoose = require("mongoose");
const request = require("supertest");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("../src/app"); // loads every model

// Registers hooks: one in-memory MongoDB per test file, emptied after every test.
exports.useDb = () => {
  let mongod;
  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
    await Promise.all(Object.values(mongoose.models).map((m) => m.init())); // build indexes
  }, 180000);
  afterEach(async () => {
    for (const c of Object.values(mongoose.connection.collections)) await c.deleteMany({});
  });
  afterAll(async () => {
    await mongoose.disconnect();
    await mongod.stop();
  });
};

exports.api = () => request(app);

exports.makeIngredient = async (over = {}) =>
  (await request(app).post("/api/ingredients").send({ name: "Rice", unit: "kg", stock: 10, costPerUnit: 60, ...over })).body;

// Murukku: 2 kg rice per batch, 50 pieces per batch, sells at 10.
exports.makeProduct = async (ingredientId, over = {}) =>
  (
    await request(app)
      .post("/api/products")
      .send({ name: "Murukku", price: 10, unitsPerBatch: 50, recipe: [{ ingredient: ingredientId, quantity: 2 }], ...over })
  ).body;
