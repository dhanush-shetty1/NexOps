const AppError = require('../utils/AppError');

// Express middleware that validates req.body, req.query, or req.params using a Zod schema.
function validate(schema, source = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || source,
        message: issue.message,
      }));
      return next(new AppError(400, 'VALIDATION_ERROR', 'Validation failed', details));
    }
    req[source] = result.data;
    return next();
  };
}

module.exports = validate;
