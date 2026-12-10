const { ZodError } = require('zod');
const ApiError = require('../utils/ApiError');

function validate(schema, source = 'body') {
  return (req, res, next) => {
    try {
      const parsed = schema.parse(req[source]);
      req[source] = parsed;
      if (source === 'query') req.validatedQuery = parsed;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const details = error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        }));
        return next(new ApiError(422, details[0]?.message || 'Validation failed', details));
      }
      return next(error);
    }
  };
}

module.exports = validate;
