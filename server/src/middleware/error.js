// 404 for any route that does not exist.
exports.notFound = (req, res) =>
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });

// One place that turns errors into consistent JSON responses.
exports.errorHandler = (err, req, res, next) => {
  if (err.name === "CastError") return res.status(400).json({ error: "Invalid id" });
  if (err.name === "ValidationError")
    return res.status(400).json({
      error: "Validation failed",
      details: Object.values(err.errors).map((validationError) => ({
        field: validationError.path,
        message: validationError.message,
      })),
    });
  if (err.code === 11000)
    return res.status(409).json({ error: "Already exists", details: err.keyValue });
  if (err.type === "entity.parse.failed")
    return res.status(400).json({ error: "Request body is not valid JSON" });

  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? "Server error" : err.message });
};
