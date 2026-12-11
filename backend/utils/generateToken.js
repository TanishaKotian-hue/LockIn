const jwt = require('jsonwebtoken');

/**
 * generateToken(userId)
 * Returns a signed JWT string for the given userId.
 */
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

module.exports = generateToken;
