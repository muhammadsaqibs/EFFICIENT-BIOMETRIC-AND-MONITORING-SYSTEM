const jwt = require('jsonwebtoken');

// ========================
// GENERATE JWT TOKEN
// ========================
const generateToken = (userId, role) => {
  const token = jwt.sign(
    {
      userId: userId,
      role: role,
      iat: Math.floor(Date.now() / 1000), // Issued at
    },
    process.env.JWT_SECRET,
    {
      expiresIn: '7d', // Token expires in 7 days
    }
  );

  return token;
};

// ========================
// VERIFY TOKEN VALIDITY
// ========================
const verifyTokenValidity = (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return { valid: true, decoded };
  } catch (error) {
    return { valid: false, error: error.message };
  }
};

// ========================
// DECODE TOKEN (WITHOUT VERIFICATION)
// ========================
const decodeToken = (token) => {
  try {
    const decoded = jwt.decode(token);
    return decoded;
  } catch (error) {
    return null;
  }
};

module.exports = {
  generateToken,
  verifyTokenValidity,
  decodeToken,
};
