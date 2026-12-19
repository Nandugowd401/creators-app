const crypto = require('crypto');

// In-memory OTP store keyed by E.164 phone number. Codes are short-lived (minutes),
// so losing them on a server restart just means the user taps "Resend code".
const otps = new Map();

const TTL_MS = () => Number(process.env.OTP_TTL_MINUTES || 5) * 60 * 1000;
const RESEND_COOLDOWN_MS = 30 * 1000;
const MAX_ATTEMPTS = 5;

function hash(code) {
  return crypto.createHash('sha256').update(String(code)).digest('hex');
}

// Returns { code } or { retryAfter } if a code was sent too recently.
function issueOtp(key) {
  const now = Date.now();
  const existing = otps.get(key);
  if (existing && now - existing.sentAt < RESEND_COOLDOWN_MS) {
    return { retryAfter: Math.ceil((RESEND_COOLDOWN_MS - (now - existing.sentAt)) / 1000) };
  }
  const code = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
  otps.set(key, { hash: hash(code), expiresAt: now + TTL_MS(), sentAt: now, attempts: 0 });
  return { code };
}

function clearOtp(key) {
  otps.delete(key);
}

// Returns { ok: true } or { ok: false, error }
function verifyOtp(key, code) {
  const entry = otps.get(key);
  if (!entry) return { ok: false, error: 'No active code for this number. Please request a new one.' };
  if (Date.now() > entry.expiresAt) {
    otps.delete(key);
    return { ok: false, error: 'This code has expired. Please request a new one.' };
  }
  if (entry.attempts >= MAX_ATTEMPTS) {
    otps.delete(key);
    return { ok: false, error: 'Too many incorrect attempts. Please request a new code.' };
  }
  const a = Buffer.from(hash(code), 'hex');
  const b = Buffer.from(entry.hash, 'hex');
  if (!crypto.timingSafeEqual(a, b)) {
    entry.attempts += 1;
    return { ok: false, error: "That code didn't match. Try again." };
  }
  otps.delete(key);
  return { ok: true };
}

module.exports = { issueOtp, verifyOtp, clearOtp };
