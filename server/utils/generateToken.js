const crypto = require('crypto');
const jwt = require('jsonwebtoken');

/**
 * Generate JWT token
 * @param {String} id - User ID
 * @param {String} role - User role
 * @returns {String} JWT token
 */
exports.generateJWT = (id, role = 'user') => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

/**
 * Verify JWT token
 * @param {String} token - JWT token
 * @returns {Object} Decoded token payload
 */
exports.verifyJWT = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
};

/**
 * Generate random token for password reset
 * @returns {Object} Token and hash
 */
exports.generateResetToken = () => {
  // Generate random token
  const resetToken = crypto.randomBytes(32).toString('hex');
  
  // Hash token
  const hashedToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');
    
  return {
    resetToken,
    hashedToken
  };
};

/**
 * Generate verification token for email verification
 * @returns {String} Verification token
 */
exports.generateVerificationToken = () => {
  return crypto.randomBytes(20).toString('hex');
};

/**
 * Generate API key for third-party integrations
 * @param {String} prefix - Key prefix
 * @returns {String} API key
 */
exports.generateAPIKey = (prefix = 'jp') => {
  const timestamp = Date.now().toString(36);
  const random = crypto.randomBytes(16).toString('hex');
  return `${prefix}_${timestamp}_${random}`;
};

/**
 * Generate session token with device info
 * @param {Object} user - User object
 * @param {Object} deviceInfo - Device information
 * @returns {Object} Session token and data
 */
exports.generateSessionToken = (user, deviceInfo) => {
  const sessionId = crypto.randomBytes(16).toString('hex');
  const sessionToken = this.generateJWT(user._id, user.role);
  
  const sessionData = {
    sessionId,
    userId: user._id,
    deviceInfo,
    createdAt: new Date(),
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
  };
  
  return {
    sessionToken,
    sessionData
  };
};

/**
 * Generate short code for OTP or verification
 * @param {Number} length - Code length
 * @returns {String} Generated code
 */
exports.generateShortCode = (length = 6) => {
  const chars = '0123456789';
  let code = '';
  
  for (let i = 0; i < length; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  
  return code;
};

/**
 * Generate unique job reference ID
 * @returns {String} Job reference ID
 */
exports.generateJobReference = () => {
  const prefix = 'JOB';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
};

/**
 * Generate application reference ID
 * @returns {String} Application reference ID
 */
exports.generateApplicationReference = () => {
  const prefix = 'APP';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
};

/**
 * Validate token expiration
 * @param {Date} expiresAt - Expiration date
 * @returns {Boolean} True if token is valid
 */
exports.isTokenValid = (expiresAt) => {
  return new Date(expiresAt) > new Date();
};

/**
 * Refresh token
 * @param {String} token - Old token
 * @returns {String} New token
 */
exports.refreshToken = (token) => {
  try {
    const decoded = jwt.decode(token);
    if (!decoded) {
      throw new Error('Invalid token');
    }
    
    return this.generateJWT(decoded.id, decoded.role);
  } catch (error) {
    throw new Error('Token refresh failed');
  }
};