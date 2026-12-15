# KitchenLedger

A small production, inventory and sales tracker for home food businesses: snack makers, tiffin services and caterers.

**Problem.** Small food businesses buy ingredients, cook in batches and sell in bits and pieces, and usually track each in a different notebook or chat. So the owner can't say what one packet really costs to make, which product earns the most, or what can be cooked with the stock on the shelf. KitchenLedger connects the three: ingredient purchases, production batches and sales.

> Transparency: KitchenLedger is a fresh MERN implementation, inspired by an earlier Django prototype of mine called SnackLedger. No code from that prototype was reused.

## Features
- **Production tab**: manage ingredients and products, define recipes, record production batches. A batch deducts ingredients automatically and adds finished units to stock.
- **Sales tab**: record sales with several items. Stock is deducted automatically and prices are taken from the product on the server.
- **Owner dashboard**: revenue, production cost, profit, top sellers, revenue for the last 7 days and low-stock warnings, calculated with MongoDB aggregation pipelines.
- **What can I make now?**: for each product, how many whole batches the current ingredient stock allows and which ingredient runs out first.

## Business rules (all enforced by the API and covered by tests)
- Production fails with `400` if any ingredient is short, and lists every shortage. Nothing is deducted.
- A sale fails with `400` if it would oversell, and nothing is deducted.
- Quantities, batches and amounts must be positive. Product stock can't be set directly, only through production and sales.
- Deductions use guarded updates (`stock >= needed` in the filter) so two simultaneous requests can't push stock below zero.
- Cost per batch, cost per unit and margin are calculated from current ingredient prices when read, so they never go stale.
- Ingredient and product names are unique regardless of case.
- Unknown fields in a request body are rejected, so a typo returns an error instead of being ignored.

## Tech
Node.js, Express, MongoDB (Atlas) with Mongoose, Zod for validation, Jest + Supertest + mongodb-memory-server for tests, React + Vite for the client.

## Run it
You need Node 20+ and a MongoDB connection string (a free MongoDB Atlas cluster works).

```bash
# 1. API
cd server
npm install
cp .env.example .env     # then set MONGO_URI (include a database name, e.g. /kitchenledger)
npm run dev              # http://localhost:5000

# 2. Client (second terminal)
cd client
npm install
npm run dev              # http://localhost:5173 (proxies /api to the server)

# 3. Tests (no database needed, an in-memory MongoDB is used)
cd server
npm test
```

## API
| Method | Route | Purpose |
|---|---|---|
| GET | `/api/health` | health check |
| GET, POST | `/api/ingredients` | list, create |
| PATCH, DELETE | `/api/ingredients/:id` | update, delete |
| GET, POST | `/api/products` | list (with computed costs), create |
| GET | `/api/products/capacity` | what can I make now? |
| GET, PATCH, DELETE | `/api/products/:id` | read, update, delete |
| GET, POST | `/api/production` | history, record a batch |
| GET, POST | `/api/sales` | history, record a sale |
| GET | `/api/owner/summary` | dashboard figures |

Errors are JSON: `{ "error": "message", "details": [...] }`.

## Project structure
```
server/src
  models/        Mongoose schemas (Ingredient, Product, ProductionBatch, Sale)
  validators/    Zod schemas, checked before the database is touched
  controllers/   business logic
  routes/        URL to controller mapping
  middleware/    validation and central error handling
server/tests     Jest + Supertest API tests
client/src       React app (pages: Production, Sales, Owner)
```

## Known limitations
- No authentication or multiple users: it assumes one owner on a trusted network.
- Production and sales are atomic per document (guarded updates with manual rollback), not full multi-document database transactions.
- Deleting an ingredient that a recipe uses is allowed. Production for that product then fails with a clear message until the recipe is fixed.
- No GST or invoice generation, and no audit trail beyond production and sales history.
- Low-stock thresholds are fixed per unit type (for example 2 kg, 500 g, 10 pcs) rather than configurable per ingredient.
- Pieces (`pcs`) can currently be entered as fractions.

## AI tool usage
<!-- Fill in honestly. Describe how Code0 was used (see docs/CODE0_LOG.md) and which other assistants you used for planning or explanation. -->
