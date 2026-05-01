const { verifyAccessToken } = require('../utils/jwt.utils');
const User = require('../models/user.model');
const { sendError } = require('../utils/response.utils');

/**
 * Protect route – requires valid JWT
 */
const protect = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return sendError(res, { statusCode: 401, message: 'Access denied. No token provided.' });
    }

    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.id).select('-password -refreshToken');

    if (!user) {
      return sendError(res, { statusCode: 401, message: 'Token is invalid or user no longer exists.' });
    }

    if (!user.isActive) {
      return sendError(res, { statusCode: 403, message: 'Your account has been deactivated.' });
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError') {
      return sendError(res, { statusCode: 401, message: 'Invalid token.' });
    }
    if (err.name === 'TokenExpiredError') {
      return sendError(res, { statusCode: 401, message: 'Token has expired. Please login again.' });
    }
    next(err);
  }
};

/**
 * Restrict to specific roles
 * Usage: authorize('admin') or authorize('admin', 'moderator')
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return sendError(res, {
        statusCode: 403,
        message: `Access forbidden. Required role(s): ${roles.join(', ')}. Your role: ${req.user.role}`,
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
