# KitchenLedger

KitchenLedger is a MERN-stack inventory and business management application designed for small food businesses. It helps manage ingredients, recipes, production batches, finished goods, and sales through a centralized dashboard.

## Features

- **Ingredient Management:** Add, update, and delete ingredients while tracking available stock and unit costs.
- **Product and Recipe Management:** Create products using ingredient-based recipes and calculate production costs and profit margins.
- **Production Management:** Create production batches, automatically deduct ingredient quantities, and update finished product stock.
- **Sales Management:** Record sales containing multiple products, calculate totals on the server, and update finished stock.
- **Stock Validation:** Prevent production when ingredient stock is insufficient and prevent sales when finished stock is unavailable.
- **Owner Dashboard:** View revenue, costs, profit, top-selling products, recent revenue trends, and low-stock warnings.
- **Production Capacity:** Calculate how many units can be produced based on available ingredients and identify the limiting ingredient.

## Tech Stack

**Frontend**
- React
- Vite
- JavaScript
- CSS

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- Zod

**Testing**
- Jest
- Supertest
- mongodb-memory-server

## Screenshots

### Production and Inventory
![Production and Inventory](screenshots/image1.png)

### Sales Management
![Sales Management](screenshots/image2.png)

### Owner Dashboard
![Owner Dashboard](screenshots/image3.png)

## Project Architecture

KitchenLedger follows a client-server architecture.

1. The React frontend provides the user interface.
2. The frontend communicates with the backend through REST API requests.
3. Express routes handle incoming requests and connect them to controllers.
4. Zod validates incoming request data.
5. Mongoose manages database operations with MongoDB.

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
│   └── src/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── validators/
│       ├── utils/
│       ├── tests/
│       ├── app.js
│       └── index.js
│
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB database or MongoDB Atlas connection

### 1. Clone the repository

```bash
git clone https://github.com/Surya-k-eng/kitchen-ledger.git
cd kitchen-ledger
```

### 2. Configure the backend

Navigate to the server directory:

```bash
cd server
npm install
```

Create a `.env` file in the server directory and configure the required environment variables:

```env
MONGODB_URI=your_mongodb_connection_string
PORT=5000
```

### 3. Start the backend

```bash
npm run dev
```

### 4. Configure and start the frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the local URL provided by Vite in your browser.

## API Endpoints

The backend exposes REST API endpoints under `/api`.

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

The backend uses Jest and Supertest for automated testing, with mongodb-memory-server for database testing.

Run the backend tests using:

```bash
npm test --prefix server
```

Ingredient-related tests were developed with Code0 and executed successfully during development.

## AI-Assisted Development

AI tools were used as development assistants during the project. Code0 was used through the VS Code extension for code exploration, reviewing implementation decisions, making targeted changes, and developing tests.

Some development activities included:

1. **Codebase Exploration:** Used Code0 to understand the existing backend structure, dependencies, and implementation of ingredient-related functionality. The project structure and generated explanations were reviewed.

2. **Backend Validation Review:** Asked Code0 to inspect ingredient validation and error-handling logic. It helped identify edge cases involving invalid input, fractional stock quantities, large numeric values, duplicate ingredient names, and invalid IDs.

3. **Validation Improvements:** Used Code0 to implement focused changes to request validation, including strict object validation, field length limits, numeric limits, and case-insensitive ingredient-name uniqueness. The proposed changes and diffs were reviewed.

4. **Error Handling:** Used Code0 to improve handling of Mongoose validation errors so invalid data could return an appropriate client error response instead of an internal server error.

5. **Automated Testing:** Used Code0 to create and run ingredient-related tests. The test execution completed successfully, and the results were reviewed.

AI-generated suggestions were treated as assistance rather than automatically accepted solutions. Implementation changes, code behavior, and test results were reviewed during development.

## Known Limitations

- The application does not currently include authentication or multi-user access.
- Stock updates use guarded database operations and rollback handling rather than MongoDB multi-document transactions.
- Deleting an ingredient referenced by an existing recipe may cause subsequent production attempts to fail until the recipe is corrected.
- GST calculations and invoice generation are not implemented.
- The application has a limited audit trail for historical stock changes.
- Low-stock warning thresholds are predefined.
- Fractional quantities are currently permitted for piece-based units.

## Repository

GitHub: https://github.com/Surya-k-eng/kitchen-ledger