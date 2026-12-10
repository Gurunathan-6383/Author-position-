const ApiError = require('../utils/ApiError');
const env = require('../config/env');

function notFoundHandler(req, res, next) {
  next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} not found`));
}

// eslint-disable-next-line no-unused-vars
function errorHandler(error, req, res, next) {
  let statusCode = error.statusCode || 500;
  let message = error.message || 'Something went wrong';
  let details = error.details;

  if (error.code === 'ER_DUP_ENTRY') {
    statusCode = 409;
    if (/position_lock/i.test(error.sqlMessage || error.message || '')) {
      message = 'This author position has just been reserved by another applicant. Please choose another position.';
    } else {
      message = 'A record with these details already exists.';
    }
  } else if (error.code === 'ER_NO_REFERENCED_ROW_2') {
    statusCode = 409;
    message = 'This record is linked to other data and cannot be changed right now.';
  } else if (error.code === 'ER_ROW_IS_REFERENCED_2') {
    statusCode = 409;
    message = 'This record is still used by other data and cannot be deleted.';
  } else if (error.code === 'ECONNREFUSED' || error.code === 'ER_ACCESS_DENIED_ERROR' || error.code === 'PROTOCOL_CONNECTION_LOST') {
    statusCode = 503;
    message = 'The database is not reachable. Please confirm XAMPP MySQL is running.';
  } else if (error.type === 'entity.too.large') {
    statusCode = 413;
    message = 'The submitted data is too large.';
  } else if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    statusCode = 400;
    message = 'Malformed JSON request body.';
  }

  if (statusCode >= 500) {
    // eslint-disable-next-line no-console
    console.error('[api] Unhandled error:', error);
  }

  res.status(statusCode).json({
    message,
    ...(details ? { errors: details } : {}),
    ...(env.nodeEnv === 'development' && statusCode >= 500 ? { stack: error.stack } : {}),
  });
}

module.exports = { notFoundHandler, errorHandler };
