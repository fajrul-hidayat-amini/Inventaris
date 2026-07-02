// ============================================================================
// Not Found Handler Middleware
// ============================================================================
// Catches all requests that don't match any registered route.
// This is placed AFTER all route definitions and BEFORE the error handler.
// ============================================================================

const { HTTP_STATUS, MESSAGES } = require('../constants');
const { sendError } = require('../utils/responseHelper');

const notFoundHandler = (req, res) => {
  return sendError(
    res,
    HTTP_STATUS.NOT_FOUND,
    `${MESSAGES.ROUTE_NOT_FOUND}: ${req.method} ${req.originalUrl}`
  );
};

module.exports = notFoundHandler;
