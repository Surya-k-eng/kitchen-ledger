const express = require("express");
const cors = require("cors");
const ingredientRoutes = require("./routes/ingredients");
const productRoutes = require("./routes/products");
const productionRoutes = require("./routes/production");
const salesRoutes = require("./routes/sales");
const ownerRoutes = require("./routes/owner");
const { notFound, errorHandler } = require("./middleware/error");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/ingredients", ingredientRoutes);
app.use("/api/products", productRoutes);
app.use("/api/production", productionRoutes);
app.use("/api/sales", salesRoutes);
app.use("/api/owner", ownerRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
