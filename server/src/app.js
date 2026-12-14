const express = require("express");
const cors = require("cors");
const ingredientRoutes = require("./routes/ingredients");
const { notFound, errorHandler } = require("./middleware/error");

// The Express app is built here and NOT started here, so tests (Supertest)
// can import it without opening a port or a database connection.
const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/ingredients", ingredientRoutes);

app.use(notFound);     // unknown route -> 404 JSON
app.use(errorHandler); // every thrown/forwarded error ends up here

module.exports = app;
