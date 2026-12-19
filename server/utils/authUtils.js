const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'creators_app_purplemerit_secret_2026';

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, expected] = storedHash.split(':');
  const derived = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expected, 'hex');
  if (derived.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derived, expectedBuf);
}

function validatePasswordStrength(password) {
  if (!password || password.length < 8) return false;
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSymbol = /[^a-zA-Z0-9\s]/.test(password);
  return hasLetter && hasNumber && hasSymbol;
}

function signToken(creator) {
  const id = creator._id ? String(creator._id) : creator.id;
  return jwt.sign({ id, username: creator.username }, JWT_SECRET, { expiresIn: '7d' });
}

function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

function sanitizeCreator(creator) {
  if (!creator) return null;
  const obj = creator.toObject ? creator.toObject() : { ...creator };
  const id = obj._id ? String(obj._id) : obj.id;
  delete obj.passwordHash;
  delete obj.resetTokenHash;
  delete obj.resetTokenExpires;
  return { ...obj, id };
}

module.exports = {
  hashPassword,
  verifyPassword,
  validatePasswordStrength,
  signToken,
  verifyToken,
  sanitizeCreator,
};
