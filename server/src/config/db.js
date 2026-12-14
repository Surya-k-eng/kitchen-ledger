const mongoose = require("mongoose");

// Opens the MongoDB connection. server.js calls this once at startup.
module.exports = async function connectDB(uri) {
  if (!uri) throw new Error("MONGO_URI is missing. Create server/.env (see .env.example).");
  await mongoose.connect(uri);
  console.log("MongoDB connected");
};
