const { connectToDatabase } = require('../config/connect');

/**
 * Middleware to ensure database connection before processing requests
 * Especially important for serverless environments
 */
const ensureDbConnection = async (req, res, next) => {
  try {
    await connectToDatabase();
    next();
  } catch (error) {
    console.error('Database connection error in middleware:', error);
    res.status(503).json({
      success: false,
      message: 'Database connection failed. Please try again later.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Wrapper function to ensure database connection for async route handlers
 * Usage: app.get('/route', withDbConnection(async (req, res) => { ... }))
 */
const withDbConnection = (handler) => {
  return async (req, res, next) => {
    try {
      await connectToDatabase();
      await handler(req, res, next);
    } catch (error) {
      console.error('Database error in route handler:', error);
      
      // Check if it's a database connection timeout specifically
      if (error.name === 'MongooseError' && error.message.includes('buffering timed out')) {
        res.status(503).json({
          success: false,
          message: 'Database operation timed out. Please try again.',
          error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
      } else {
        res.status(500).json({
          success: false,
          message: 'Internal server error',
          error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
      }
    }
  };
};

module.exports = {
  ensureDbConnection,
  withDbConnection
};
