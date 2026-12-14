// validate(schema) returns a middleware that checks req.body against a zod schema.
// Bad input -> 400 with a readable list of problems. Good input -> cleaned body, next().
module.exports = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      error: "Validation failed",
      details: result.error.issues.map((i) => ({
        field: i.path.join("."),
        message: i.message,
      })),
    });
  }
  req.body = result.data;
  next();
};
