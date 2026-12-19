require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const { initStore, isUsingMongo, findCreatorByUsernameOrSlug, createBooking } = require('./store/dataStore');
const { sanitizeCreator } = require('./utils/authUtils');
const authRoutes = require('./routes/auth');
const { verifyEmailTransport } = require('./services/emailService');
const { logSmsConfig } = require('./services/smsService');
const bookingRoutes = require('./routes/bookings');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '8mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    storage: isUsingMongo() ? 'mongodb' : 'local-json',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/bookings', bookingRoutes);

// Public creator booking page endpoints
app.get('/api/public/:slug', async (req, res) => {
  const creator = await findCreatorByUsernameOrSlug(req.params.slug);
  if (!creator) return res.status(404).json({ error: 'Creator not found.' });
  const c = sanitizeCreator(creator);
  return res.json({
    creator: {
      id: c.id,
      firstName: c.firstName || 'Aanya',
      lastName: c.lastName || 'Kapoor',
      username: c.username || 'aanya',
      bookingSlug: c.bookingSlug || 'aisha',
      avatarUrl: c.avatarUrl,
      websiteTheme: c.websiteTheme,
      timezone: c.timezone,
      weeklyHours: c.weeklyHours,
      unavailableDays: c.unavailableDays,
      pricing: c.pricing,
    },
  });
});

app.post('/api/public/:slug/book', async (req, res) => {
  const creator = await findCreatorByUsernameOrSlug(req.params.slug);
  if (!creator) return res.status(404).json({ error: 'Creator not found.' });
  const creatorId = creator._id ? String(creator._id) : creator.id;
  const { callerName, callerHandle, callerType, callType, dateLabel, timeRange, message } = req.body || {};
  if (!callerName) return res.status(400).json({ error: 'Your name is required.' });

  const durationMin = callType === 'Voice' ? 15 : 30;
  const priceInr =
    callerType === 'brand'
      ? creator.pricing?.brandCallPrice || 5000
      : callType === 'Voice'
      ? creator.pricing?.voice15Price || 800
      : creator.pricing?.video30Price || 1500;

  const created = await createBooking(creatorId, {
    callerName: callerName.trim(),
    callerInitial: callerName.trim()[0].toUpperCase(),
    callerHandle: callerHandle || `@${callerName.trim().toLowerCase().replace(/\s+/g, '.')}`,
    callerType: callerType === 'brand' ? 'brand' : 'fan',
    memberSince: callerType === 'brand' ? 'Brand Partner' : 'Fan since Oct 2026',
    bookingHistoryTag: 'First-time booking',
    callType: callType === 'Voice' ? 'Voice' : 'Video',
    durationMin,
    priceInr,
    dateBadgeTop: 'NEW',
    dateBadgeDay: '13',
    dateLabel: dateLabel || 'Tue, Oct 13',
    isoDate: '2026-10-13',
    timeRange: timeRange || '11:00 – 11:30 AM',
    status: 'pending',
    respondInLabel: 'Respond in 48h',
    conflictNotice: '',
    message: message || 'Booked from your public booking link.',
    startsInLabel: '',
    callState: 'scheduled',
  });
  return res.status(201).json({ booking: created });
});

// Serve built React frontend when available (single-service Render/production deployment)
const clientDist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

logSmsConfig();
verifyEmailTransport();

initStore()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`[Server] Creators.app API listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('[Server] Failed to start:', err);
    process.exit(1);
  });
