const express = require('express');
const router = express.Router();
const {
  hashPassword,
  verifyPassword,
  validatePasswordStrength,
  signToken,
  sanitizeCreator,
} = require('../utils/authUtils');
const {
  findCreatorByEmail,
  findCreatorByPhone,
  createCreator,
  updateCreator,
  isUsernameTaken,
} = require('../store/dataStore');
const { requireAuth } = require('../middleware/authMiddleware');
const crypto = require('crypto');
const { issueOtp, verifyOtp, clearOtp } = require('../services/otpService');
const { sendOtpSms, toE164 } = require('../services/smsService');
const { sendPasswordResetEmail } = require('../services/emailService');

function sha256(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex');
}

function isOtpTestMode() {
  return String(process.env.OTP_TEST_MODE || '').trim().toLowerCase() === 'true';
}

// Generates a 6-digit OTP and texts it. On success returns
// { phone, smsDelivered, testCode? }; returns false after already sending an error response.
// OTP_TEST_MODE=true: if the SMS can't be delivered (e.g. Twilio trial + unverified number),
// the code is returned to the client so it can be shown on screen instead.
async function sendOtpTo(rawPhone, res) {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) {
    res.status(400).json({ error: 'Please enter a valid mobile number.' });
    return false;
  }
  const phone = toE164(rawPhone);
  const issued = issueOtp(phone);
  if (issued.retryAfter) {
    res.status(429).json({
      error: `Please wait ${issued.retryAfter}s before requesting another code.`,
      retryAfter: issued.retryAfter,
    });
    return false;
  }
  try {
    const result = await sendOtpSms(phone, issued.code);
    if (result.delivered) return { phone, smsDelivered: true };
    // Console provider (no SMS service configured)
    return isOtpTestMode()
      ? { phone, smsDelivered: false, testCode: issued.code }
      : { phone, smsDelivered: false };
  } catch (err) {
    console.error('[SMS] Failed to send OTP:', err.message);
    if (isOtpTestMode()) {
      console.log(`[SMS:TEST-MODE] Showing OTP on screen for ${phone}: ${issued.code}`);
      return { phone, smsDelivered: false, testCode: issued.code };
    }
    clearOtp(phone);
    res.status(502).json({ error: "We couldn't send the code to this number. Please try again." });
    return false;
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/check-identifier', async (req, res) => {
  const { type, value } = req.body || {};
  if (type === 'phone') {
    const sent = await sendOtpTo(value, res);
    if (!sent) return undefined;
    const existing = await findCreatorByPhone(sent.phone);
    return res.json({ exists: Boolean(existing), otpSent: true, ...sent });
  }

  const email = String(value || '').trim().toLowerCase();
  if (!EMAIL_RE.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  const existing = await findCreatorByEmail(email);
  return res.json({ exists: Boolean(existing), email });
});

router.post('/send-otp', async (req, res) => {
  const sent = await sendOtpTo(req.body?.phone, res);
  if (!sent) return undefined;
  return res.json({ otpSent: true, ...sent });
});

router.post('/login', async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  if (!EMAIL_RE.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  const creator = await findCreatorByEmail(email);
  if (!creator || !verifyPassword(password, creator.passwordHash)) {
    return res.status(401).json({ error: 'Incorrect password. Try again or reset it.' });
  }
  const token = signToken(creator);
  return res.json({ token, creator: sanitizeCreator(creator) });
});

router.post('/register', async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  if (!EMAIL_RE.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (!validatePasswordStrength(password)) {
    return res.status(400).json({
      error: 'Password must be 8+ characters and include a letter, a number, and a symbol.',
    });
  }
  const existing = await findCreatorByEmail(email);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const creator = await createCreator({
    email,
    passwordHash: hashPassword(password),
    firstName: '',
    lastName: '',
    username: '',
    bookingSlug: '',
    accountName: email.split('@')[0],
    accountEmail: email,
    hasCompletedOnboarding: false,
    hasSetupBookings: false,
  });

  const token = signToken(creator);
  return res.status(201).json({ token, creator: sanitizeCreator(creator) });
});

router.post('/verify-otp', async (req, res) => {
  const phone = toE164(req.body?.phone);
  const code = String(req.body?.code || '').trim();

  if (!phone || !/^\d{6}$/.test(code)) {
    return res.status(400).json({ error: "That code didn't match. Try again." });
  }
  const result = verifyOtp(phone, code);
  if (!result.ok) {
    return res.status(400).json({ error: result.error });
  }

  let creator = await findCreatorByPhone(phone);
  let isNew = false;
  if (!creator) {
    isNew = true;
    creator = await createCreator({
      phone,
      firstName: '',
      lastName: '',
      username: '',
      bookingSlug: '',
      accountName: phone,
      accountEmail: 'creator@creators.app',
      hasCompletedOnboarding: false,
      hasSetupBookings: false,
    });
  }

  const token = signToken(creator);
  return res.json({ token, isNew, creator: sanitizeCreator(creator) });
});

router.post('/oauth', async (req, res) => {
  const provider = req.body?.provider === 'apple' ? 'apple' : 'google';
  const email = provider === 'apple' ? 'aanya.apple@example.com' : 'aanya@example.com';
  let creator = await findCreatorByEmail(email);
  let isNew = false;
  if (!creator) {
    isNew = true;
    creator = await createCreator({
      email,
      firstName: 'Aanya',
      lastName: 'Kapoor',
      username: `aanya.${provider}`,
      bookingSlug: `aanya-${provider}`,
      displayInitials: 'AK',
      accountName: 'Aanya Kapoor',
      accountEmail: email,
      hasCompletedOnboarding: false,
      hasSetupBookings: true,
    });
  }
  const token = signToken(creator);
  return res.json({ token, isNew, creator: sanitizeCreator(creator) });
});

router.post('/forgot-password', async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!EMAIL_RE.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  const genericResponse = {
    sent: true,
    message: `If an account exists for ${email}, we've sent a password reset link.`,
  };

  // Don't reveal whether the email is registered.
  const creator = await findCreatorByEmail(email);
  if (!creator) return res.json(genericResponse);

  const token = crypto.randomBytes(32).toString('hex');
  const ttlMinutes = Number(process.env.RESET_TOKEN_TTL_MINUTES || 30);
  const id = creator._id ? String(creator._id) : creator.id;
  await updateCreator(id, {
    resetTokenHash: sha256(token),
    resetTokenExpires: new Date(Date.now() + ttlMinutes * 60 * 1000).toISOString(),
  });

  const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, '');
  const resetUrl = `${clientUrl}/reset-password?token=${token}&email=${encodeURIComponent(email)}`;

  try {
    await sendPasswordResetEmail(email, resetUrl, creator.firstName);
  } catch (err) {
    console.error('[Email] Failed to send reset email:', err.message);
    return res.status(502).json({ error: "We couldn't send the reset email. Please try again shortly." });
  }
  return res.json(genericResponse);
});

router.post('/reset-password', async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const token = String(req.body?.token || '').trim();
  const password = String(req.body?.password || '');
  const invalid = { error: 'This reset link is invalid or has expired. Please request a new one.' };

  if (!EMAIL_RE.test(email) || !/^[a-f0-9]{64}$/.test(token)) {
    return res.status(400).json(invalid);
  }
  const creator = await findCreatorByEmail(email);
  if (!creator || !creator.resetTokenHash || !creator.resetTokenExpires) {
    return res.status(400).json(invalid);
  }
  const expected = Buffer.from(creator.resetTokenHash, 'hex');
  const actual = Buffer.from(sha256(token), 'hex');
  const expired = new Date(creator.resetTokenExpires).getTime() < Date.now();
  if (expired || expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) {
    return res.status(400).json(invalid);
  }
  if (!validatePasswordStrength(password)) {
    return res.status(400).json({
      error: 'Password must be 8+ characters and include a letter, a number, and a symbol.',
    });
  }

  const id = creator._id ? String(creator._id) : creator.id;
  await updateCreator(id, {
    passwordHash: hashPassword(password),
    resetTokenHash: '',
    resetTokenExpires: null,
  });
  return res.json({ reset: true, message: 'Your password has been reset. You can now log in.' });
});

router.get('/check-username', async (req, res) => {
  const username = String(req.body?.username || req.query?.username || '')
    .trim()
    .toLowerCase();
  const excludeId = req.query?.excludeId || null;
  if (!username) {
    return res.json({ available: false, suggestions: ['aanya.kapoor', 'aanya_k', 'itsaanya'] });
  }
  const taken = await isUsernameTaken(username, excludeId);
  if (taken) {
    return res.json({
      available: false,
      suggestions: [`${username}.kapoor`, `${username}_k`, `its${username}`],
    });
  }
  return res.json({ available: true, suggestions: [] });
});

router.put('/profile', requireAuth, async (req, res) => {
  const { firstName, lastName, username, avatarUrl } = req.body || {};
  const cleanUser = String(username || '').trim().toLowerCase();

  if (!avatarUrl) {
    return res.status(400).json({ error: 'A profile photo is required', field: 'avatar' });
  }
  if (!firstName || !lastName || !cleanUser) {
    return res.status(400).json({ error: 'Please fill in all profile fields.' });
  }
  const taken = await isUsernameTaken(cleanUser, req.creatorId);
  if (taken) {
    return res.status(409).json({
      error: 'This username is already taken.',
      field: 'username',
      suggestions: ['aanya.kapoor', 'aanya_k', 'itsaanya'],
    });
  }

  const initials = `${firstName[0] || ''}${lastName[0] || ''}`.toUpperCase() || 'AK';
  const updated = await updateCreator(req.creatorId, {
    firstName: String(firstName).trim(),
    lastName: String(lastName).trim(),
    username: cleanUser,
    bookingSlug: cleanUser,
    avatarUrl,
    displayInitials: initials,
    accountName: `${String(firstName).trim()} ${String(lastName).trim()}`,
  });
  return res.json({ creator: sanitizeCreator(updated) });
});

router.put('/website', requireAuth, async (req, res) => {
  const { color, font, completeOnboarding } = req.body || {};
  const updated = await updateCreator(req.creatorId, {
    websiteTheme: {
      color: color || req.creator.websiteTheme?.color || 'purple',
      font: font || req.creator.websiteTheme?.font || 'Geist',
    },
    hasCompletedOnboarding: completeOnboarding !== false,
  });
  return res.json({ creator: sanitizeCreator(updated) });
});

router.get('/me', requireAuth, async (req, res) => {
  return res.json({ creator: sanitizeCreator(req.creator) });
});

module.exports = router;
