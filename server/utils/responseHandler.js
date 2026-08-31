/**
 * Success response handler
 * @param {Object} res - Express response object
 * @param {Number} statusCode - HTTP status code
 * @param {String} message - Success message
 * @param {Object} data - Response data
 * @param {Object} meta - Metadata (pagination, etc.)
 * @returns {Object} JSON response
 */
exports.successResponse = (res, statusCode = 200, message = 'Success', data = {}, meta = {}) => {
  const response = {
    success: true,
    message,
    data,
    meta
  };
  
  // Remove empty meta object
  if (Object.keys(meta).length === 0) {
    delete response.meta;
  }
  
  return res.status(statusCode).json(response);
};

/**
 * Error response handler
 * @param {Object} res - Express response object
 * @param {Number} statusCode - HTTP status code
 * @param {String} message - Error message
 * @param {Array} errors - Error details
 * @param {String} code - Error code
 * @returns {Object} JSON response
 */
exports.errorResponse = (res, statusCode = 400, message = 'Error', errors = [], code = null) => {
  const response = {
    success: false,
    message,
    errors: errors.length > 0 ? errors : undefined,
    code
  };
  
  // Remove empty errors array
  if (!errors || errors.length === 0) {
    delete response.errors;
  }
  
  return res.status(statusCode).json(response);
};

/**
 * Validation error response
 * @param {Object} res - Express response object
 * @param {Array} errors - Validation errors
 * @returns {Object} JSON response
 */
exports.validationError = (res, errors) => {
  const formattedErrors = errors.map(error => ({
    field: error.path,
    message: error.msg,
    value: error.value
  }));
  
  return this.errorResponse(
    res,
    422,
    'Validation failed',
    formattedErrors,
    'VALIDATION_ERROR'
  );
};

/**
 * Not found response
 * @param {Object} res - Express response object
 * @param {String} resource - Resource name
 * @returns {Object} JSON response
 */
exports.notFoundResponse = (res, resource = 'Resource') => {
  return this.errorResponse(
    res,
    404,
    `${resource} not found`,
    [],
    'NOT_FOUND'
  );
};

/**
 * Unauthorized response
 * @param {Object} res - Express response object
 * @param {String} message - Error message
 * @returns {Object} JSON response
 */
exports.unauthorizedResponse = (res, message = 'Unauthorized access') => {
  return this.errorResponse(
    res,
    401,
    message,
    [],
    'UNAUTHORIZED'
  );
};

/**
 * Forbidden response
 * @param {Object} res - Express response object
 * @param {String} message - Error message
 * @returns {Object} JSON response
 */
exports.forbiddenResponse = (res, message = 'Access forbidden') => {
  return this.errorResponse(
    res,
    403,
    message,
    [],
    'FORBIDDEN'
  );
};

/**
 * Bad request response
 * @param {Object} res - Express response object
 * @param {String} message - Error message
 * @returns {Object} JSON response
 */
exports.badRequestResponse = (res, message = 'Bad request') => {
  return this.errorResponse(
    res,
    400,
    message,
    [],
    'BAD_REQUEST'
  );
};

/**
 * Internal server error response
 * @param {Object} res - Express response object
 * @param {Error} error - Error object
 * @returns {Object} JSON response
 */
exports.serverErrorResponse = (res, error = null) => {
  const message = process.env.NODE_ENV === 'production' 
    ? 'Internal server error' 
    : error?.message || 'Internal server error';
    
  return this.errorResponse(
    res,
    500,
    message,
    process.env.NODE_ENV === 'development' && error ? [error.stack] : undefined,
    'SERVER_ERROR'
  );
};

/**
 * Conflict response
 * @param {Object} res - Express response object
 * @param {String} message - Error message
 * @returns {Object} JSON response
 */
exports.conflictResponse = (res, message = 'Resource conflict') => {
  return this.errorResponse(
    res,
    409,
    message,
    [],
    'CONFLICT'
  );
};

/**
 * Rate limit exceeded response
 * @param {Object} res - Express response object
 * @returns {Object} JSON response
 */
exports.rateLimitResponse = (res) => {
  return this.errorResponse(
    res,
    429,
    'Too many requests, please try again later',
    [],
    'RATE_LIMIT_EXCEEDED'
  );
};

/**
 * Created response (201)
 * @param {Object} res - Express response object
 * @param {String} message - Success message
 * @param {Object} data - Created resource data
 * @param {String} location - Resource location URL
 * @returns {Object} JSON response
 */
exports.createdResponse = (res, message = 'Resource created successfully', data = {}, location = null) => {
  const response = this.successResponse(res, 201, message, data);
  
  if (location) {
    res.location(location);
  }
  
  return response;
};

/**
 * No content response (204)
 * @param {Object} res - Express response object
 * @returns {Object} Empty response
 */
exports.noContentResponse = (res) => {
  return res.status(204).end();
};

/**
 * Pagination metadata generator
 * @param {Number} total - Total items
 * @param {Number} page - Current page
 * @param {Number} limit - Items per page
 * @returns {Object} Pagination metadata
 */
exports.generatePagination = (total, page, limit) => {
  const totalPages = Math.ceil(total / limit);
  const nextPage = page < totalPages ? page + 1 : null;
  const prevPage = page > 1 ? page - 1 : null;
  
  return {
    total,
    page,
    limit,
    totalPages,
    nextPage,
    prevPage,
    hasNext: nextPage !== null,
    hasPrev: prevPage !== null
  };
};

/**
 * Format API response with pagination
 * @param {Object} res - Express response object
 * @param {Array} data - Response data
 * @param {Number} total - Total items
 * @param {Number} page - Current page
 * @param {Number} limit - Items per page
 * @param {String} message - Success message
 * @returns {Object} JSON response
 */
exports.paginatedResponse = (res, data, total, page, limit, message = 'Success') => {
  const pagination = this.generatePagination(total, page, limit);
  
  return this.successResponse(
    res,
    200,
    message,
    data,
    { pagination }
  );
};

/**
 * Format validation errors from express-validator
 * @param {Array} errors - Express validator errors
 * @returns {Array} Formatted errors
 */
exports.formatValidationErrors = (errors) => {
  return errors.array().map(error => ({
    field: error.path,
    message: error.msg,
    value: error.value
  }));
};

/**
 * Handle async controller errors
 * @param {Function} fn - Async controller function
 * @returns {Function} Wrapped function with error handling
 */
exports.asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};