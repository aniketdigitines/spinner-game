const jwt = require('jsonwebtoken');

const JWT_SECRET_KEY =
  process.env.JWT_SECRET || 'your-secret-key-CHANGE-THIS-IN-PROD';

const generateJwtToken = (payload) => {
  if (typeof payload !== 'object' || payload === null) {
    throw new Error('Payload must be a non-null object');
  }
  const token = jwt.sign(payload, JWT_SECRET_KEY, { expiresIn: '7d' });

  return token;
};

const verifyJwtToken = (token) => {
  try {
    const decoded = jwt.verify(token, JWT_SECRET_KEY);
    return decoded;
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
};

module.exports = {
  generateJwtToken,
  verifyJwtToken,
};
