const jwt = require('jsonwebtoken');
const config = require('../config/env');
const User = require('../models/User');

async function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    let token = null;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    } else if (req.headers['x-access-token']) {
      token = req.headers['x-access-token'];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'AUTH_TOKEN_MISSING',
        message: 'Authentication token is required to access this resource.',
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, config.jwtSecret);
    } catch (err) {
      return res.status(401).json({
        success: false,
        error: 'AUTH_TOKEN_INVALID',
        message: 'Invalid or expired authentication token. Please log in again.',
      });
    }

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'AUTH_USER_NOT_FOUND',
        message: 'User account associated with this token no longer exists.',
      });
    }

    req.user = {
      id: String(user._id || user.id),
      name: user.name,
      email: user.email,
      role: user.role || 'operator',
    };

    next();
  } catch (err) {
    next(err);
  }
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({
        success: false,
        error: 'FORBIDDEN_INSUFFICIENT_PERMISSIONS',
        message: `This action requires ${role} role privileges.`,
      });
    }
    next();
  };
}

module.exports = {
  authMiddleware,
  requireRole,
};
