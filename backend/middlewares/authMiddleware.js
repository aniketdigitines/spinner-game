const { verifyJwtToken } = require('../utils/jwt');
const User = require('../models/User');

const protectUser = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];

      const decoded = verifyJwtToken(token);

      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        // Ensure it was a user token
        throw new Error('Not found');
      }

      if (req.user.status !== 'active') {
        return res.status(403).json({
          message: `Your account is ${req.user.status}. Please contact admin.`,
        });
      }

      next();
    } catch (error) {
      console.error(error);
      res.status(401).json({
        message: 'Not authorized, token failed',
      });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
};

const protectAdmin = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];

      const decoded = verifyJwtToken(token);

      req.admin = await User.findById(decoded.id).select('-password');

      if (!req.admin || req.admin.role !== 'admin') {
        // Ensure it was an admin token
        throw new Error('Not found');
      }

      next();
    } catch (error) {
      console.error(error);
      res.status(401).json({
        message: 'Not authorized, token failed',
        error: error.message,
      });
    }
  }

  if (!token) {
    res.status(401).json({ message: 'Not authorized, no token' });
  }
};

module.exports = { protectUser, protectAdmin };
