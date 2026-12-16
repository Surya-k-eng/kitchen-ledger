# KitchenLedger

KitchenLedger is a MERN-stack inventory and business management application for small food businesses. It manages ingredients, recipes, production batches, finished goods and sales through a single owner dashboard.

## The Problem

Small food businesses, such as a snack or murukku maker, often track stock, recipe costs and sales in notebooks or from memory. That makes it hard for the owner to tell whether they can fill an order, what a batch really costs, which ingredient is holding production back, or whether they are selling stock they no longer have.

KitchenLedger gives the owner one place to see ingredient stock, recipe costs, production and sales. It also blocks production or sales that the current stock cannot support, so the numbers stay trustworthy.

## Features

- **Ingredient Management:** Add, update and delete ingredients while tracking stock and unit costs.
- **Product and Recipe Management:** Create products from ingredient-based recipes and calculate production cost and profit margin.
- **Production Management:** Create production batches that automatically deduct ingredient stock and add finished product stock.
- **Sales Management:** Record sales with multiple products; totals are calculated on the server and finished stock is updated.
- **Stock Validation:** Production is blocked when ingredient stock is insufficient, and sales are blocked when finished stock is unavailable.
- **Owner Dashboard:** Revenue, costs, profit, top-selling products, recent revenue trend and low-stock warnings.
- **Production Capacity:** Shows how many units can be made from current ingredients and which ingredient is the limiting one.

## Tech Stack

**Frontend:** React, Vite, JavaScript, CSS

**Backend:** Node.js, Express.js, MongoDB, Mongoose, Zod

**Testing:** Jest, Supertest, mongodb-memory-server

**AI development tool:** Code0 (VS Code extension), used mainly for testing and pipeline validation (see below)

## Screenshots

### Production and Inventory
![Production and Inventory](screenshots/image1.png)

### Sales Management
![Sales Management](screenshots/image2.png)

### Owner Dashboard
![Owner Dashboard](screenshots/image3.png)

## Project Architecture

KitchenLedger uses a client-server architecture. A request moves through this pipeline:

1. The React frontend sends a REST request to the Express API.
2. Express routes pass the request to a validation middleware.
3. Zod validates the request body and rejects bad input with a 4xx error.
4. The controller runs the business logic (stock checks, guarded updates, rollback).
5. Mongoose reads and writes MongoDB.
6. A central error handler turns any failure into a consistent JSON error response.

### Project Structure

```text
kitchen-ledger/
├── client/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── api.js
│       ├── App.jsx
│       ├── main.jsx
│       └── styles.css
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── validators/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   └── tests/
│
├── docs/
├── screenshots/
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- A MongoDB database or a MongoDB Atlas connection string

### 1. Clone the repository

```bash
git clone https://github.com/Surya-k-eng/kitchen-ledger.git
cd kitchen-ledger
```

### 2. Configure and start the backend

```bash
cd server
npm install
cp .env.example .env
```

Open `server/.env` and set your values. Include a database name at the end of the connection string:

```env
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/kitchenledger
PORT=5000
```

Start the API:

```bash
npm run dev
```

### 3. Configure and start the frontend

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

Open the local URL that Vite prints (default `http://localhost:5173`). In development, Vite forwards `/api` requests to the backend on port 5000, so keep `PORT=5000` or update the proxy in `client/vite.config.js`.

## API Endpoints

All endpoints are under `/api`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check API health |
| GET | `/api/ingredients` | Get all ingredients |
| POST | `/api/ingredients` | Create an ingredient |
| PATCH | `/api/ingredients/:id` | Update an ingredient |
| DELETE | `/api/ingredients/:id` | Delete an ingredient |
| GET | `/api/products` | Get all products |
| POST | `/api/products` | Create a product |
| GET | `/api/products/capacity` | Calculate production capacity |
| GET | `/api/products/:id` | Get a product |
| PATCH | `/api/products/:id` | Update a product |
| DELETE | `/api/products/:id` | Delete a product |
| GET | `/api/production` | Get production records |
| POST | `/api/production` | Create a production batch |
| GET | `/api/sales` | Get sales records |
| POST | `/api/sales` | Record a sale |
| GET | `/api/owner/summary` | Get dashboard summary |

## Testing

The backend has automated API tests using Jest and Supertest, with mongodb-memory-server so tests run against an in-memory database and never touch real data.

```bash
npm test --prefix server
```

The tests cover ingredients, products, production, sales and the owner summary. They check successful workflows as well as failures: invalid input, insufficient stock, unknown products and invalid IDs.

## AI-Assisted Development with Code0

Code0 was my main tool for **testing the code, validating the request pipeline, and writing test cases**. I used it as an assistant, not as a replacement for understanding the code: for every task below I read the output, ran the tests myself, and checked the real API responses before keeping anything.

### 1. Writing test cases
- **What I used Code0 for:** Generating Jest + Supertest test cases for API routes, including both normal workflows and failure cases (invalid input, insufficient stock, bad IDs).
- **How it helped:** It produced a first set of cases quickly and suggested edge cases I had not listed.
- **What I verified myself:** I read each test to confirm it checked the right behavior, and removed or rewrote cases that only passed because they asserted the wrong thing.
- **Outcome:** Test suites for ingredients, products, production, sales and the owner summary.

### 2. Running tests and debugging failures
- **What I used Code0 for:** Running the suite and investigating failing tests.
- **How it helped:** It pointed to likely causes faster than reading stack traces alone.
- **What I verified myself:** I reproduced each failure, confirmed the cause in the code, and re-ran the full suite after every fix.
- **Outcome:** The full suite passes locally.

### 3. Validating the request pipeline
- **What I used Code0 for:** Checking the route → Zod validation → controller → Mongoose → error handler flow, to confirm bad input returns a proper client error and not a 500.
- **How it helped:** It traced where each type of failure ends up and highlighted paths I had not tested.
- **What I verified myself:** I sent malformed requests to the running API and checked the status codes and response bodies.
- **Outcome:** Invalid data, duplicate names, bad IDs and malformed JSON return clear 4xx JSON errors.

### 4. Validation and edge-case review
- **What I used Code0 for:** Reviewing ingredient validation for fractional quantities, very large numbers, duplicate names (case-insensitive) and invalid IDs.
- **How it helped:** It proposed focused changes such as strict object validation, field length limits and numeric limits.
- **What I verified myself:** I reviewed every diff before accepting it and added tests for the new rules.
- **Outcome:** Stricter validation backed by tests.

### 5. Codebase exploration
- **What I used Code0 for:** Understanding the structure and dependencies of the backend while I was building it.
- **What I verified myself:** I read the explanations against the actual files before relying on them.

## Known Limitations

- No authentication or multi-user access.
- Stock updates use guarded database operations with manual rollback instead of MongoDB multi-document transactions.
- Deleting an ingredient that a recipe uses makes production for that product fail until the recipe is corrected.
- GST calculation and invoice generation are not implemented.
- There is only a limited audit trail for historical stock changes.
- Low-stock warning thresholds are predefined.
- Fractional quantities are allowed for piece-based units.
- A sale that lists the same product twice in one request is rejected with a misleading "product does not exist" message.

## Repository

GitHub: https://github.com/Surya-k-eng/kitchen-ledger
