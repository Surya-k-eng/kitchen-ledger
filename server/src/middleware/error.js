exports.notFound = (req, res) => res.status(404).json({ error: "Route not found" });

// Central error handler: every failure becomes JSON { error, details? }.
// eslint-disable-next-line no-unused-vars
exports.errorHandler = (err, req, res, next) => {
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || "value";
    return res.status(409).json({ error: `A record with that ${field} already exists` });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ error: `Invalid ${err.path === "_id" ? "id" : err.path}` });
  }
  if (err.name === "ValidationError") {
    const details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    return res.status(400).json({ error: "Validation failed", details });
  }
  // Malformed JSON and other client errors raised by body-parser carry a 4xx status.
  const status = err.status || err.statusCode;
  if (status >= 400 && status < 500) {
    return res.status(status).json({ error: err.type === "entity.parse.failed" ? "Malformed JSON body" : err.message });
  }
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
};
