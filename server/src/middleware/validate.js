// Checks req.body against a Zod schema before the database is touched.
// On success req.body is replaced by the parsed (trimmed, typed) data.
module.exports = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body ?? {});
  if (!result.success) {
    const details = result.error.issues.map((i) => ({ field: i.path.join("."), message: i.message }));
    return res.status(400).json({ error: "Validation failed", details });
  }
  req.body = result.data;
  next();
};
