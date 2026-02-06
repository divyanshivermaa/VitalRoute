/**
 * Response utilities
 * Standardized response formatting for all API endpoints
 */

/**
 * Send success response
 */
export const sendSuccess = (res, data = null, message = 'Success', statusCode = 200) => {
  res.status(statusCode).json({
    success: true,
    message,
    data: data || undefined,
    timestamp: new Date().toISOString()
  });
};

/**
 * Send error response
 */
export const sendError = (res, message = 'Error', statusCode = 500, error = null) => {
  const isDevelopment = process.env.NODE_ENV !== 'production';
  
  res.status(statusCode).json({
    success: false,
    message,
    error: error && isDevelopment ? error : undefined,
    timestamp: new Date().toISOString()
  });
};

/**
 * Send paginated response
 */
export const sendPaginatedResponse = (res, data, page, limit, total, message = 'Success') => {
  res.status(200).json({
    success: true,
    message,
    data,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    },
    timestamp: new Date().toISOString()
  });
};

export default {
  sendSuccess,
  sendError,
  sendPaginatedResponse
};
