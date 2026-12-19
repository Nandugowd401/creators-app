const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/authMiddleware');
const { sanitizeCreator } = require('../utils/authUtils');
const {
  getBookingsForCreator,
  updateBooking,
  createBooking,
  updateCreator,
  cancelAllUpcomingBookings,
  resetCreatorBookingsDemo,
  getDefaultWeeklyHours,
  getDefaultUnavailableDays,
} = require('../store/dataStore');

router.use(requireAuth);

router.get('/', async (req, res) => {
  const bookings = await getBookingsForCreator(req.creatorId);
  const c = sanitizeCreator(req.creator);

  const pending = bookings.filter((b) => b.status === 'pending');
  const upcoming = bookings.filter((b) => b.status === 'upcoming');
  const pendingFans = pending.filter((b) => b.callerType === 'fan').length;
  const pendingBrands = pending.filter((b) => b.callerType === 'brand').length;

  return res.json({
    bookings,
    summary: {
      needsResponseCount: pending.length,
      pendingFans,
      pendingBrands,
      upcomingThisWeek: upcoming.length,
      nextCallSummary: upcoming[0]
        ? `Next: ${upcoming[0].dateLabel}, ${upcoming[0].timeRange.split('–')[0].trim()}`
        : 'No upcoming calls',
      earnedOctInr: 24300,
      earnedDeltaLabel: '+18% vs September',
    },
    aiBrandCalls: [
      {
        id: 'ai-zomato',
        brand: 'Zomato',
        summary: 'Discussed Festive Lunch Box Reels campaign · Budget ₹1.2L · Timeline Oct 18–25',
        status: 'Summary ready',
      },
      {
        id: 'ai-lenskart',
        brand: 'Lenskart',
        summary: 'Discussed Blu Zero eyewear integration · Budget ₹85K · Needs deliverable confirmation',
        status: 'Summary ready',
      },
    ],
    creator: c,
  });
});

router.post('/:id/accept', async (req, res) => {
  const updated = await updateBooking(req.creatorId, req.params.id, {
    status: 'upcoming',
    respondInLabel: '',
    startsInLabel: 'Confirmed just now',
    callState: 'scheduled',
  });
  if (!updated) return res.status(404).json({ error: 'Booking not found.' });
  return res.json({ booking: updated });
});

router.post('/:id/decline', async (req, res) => {
  const { reason, note, sendBookingLink } = req.body || {};
  const updated = await updateBooking(req.creatorId, req.params.id, {
    status: 'declined',
    declineReason: reason || "I'm not available then",
    declineNote: note || '',
    sendBookingLinkOnDecline: sendBookingLink !== false,
  });
  if (!updated) return res.status(404).json({ error: 'Booking not found.' });
  return res.json({ booking: updated });
});

router.post('/:id/undo-decline', async (req, res) => {
  const updated = await updateBooking(req.creatorId, req.params.id, {
    status: 'pending',
    declineReason: '',
    declineNote: '',
  });
  if (!updated) return res.status(404).json({ error: 'Booking not found.' });
  return res.json({ booking: updated });
});

router.post('/:id/cancel', async (req, res) => {
  const updated = await updateBooking(req.creatorId, req.params.id, {
    status: 'cancelled',
  });
  if (!updated) return res.status(404).json({ error: 'Booking not found.' });
  return res.json({ booking: updated });
});

router.post('/cancel-all', async (req, res) => {
  const bookings = await cancelAllUpcomingBookings(req.creatorId);
  return res.json({ bookings });
});

router.put('/availability', async (req, res) => {
  const { timezone, weeklyHours, unavailableDays, bookingRules, hasSetupBookings } = req.body || {};
  const updated = await updateCreator(req.creatorId, {
    timezone: timezone || req.creator.timezone,
    weeklyHours: Array.isArray(weeklyHours) ? weeklyHours : req.creator.weeklyHours,
    unavailableDays: Array.isArray(unavailableDays) ? unavailableDays : req.creator.unavailableDays,
    bookingRules: bookingRules || req.creator.bookingRules,
    hasSetupBookings: hasSetupBookings !== undefined ? hasSetupBookings : true,
  });
  return res.json({ creator: sanitizeCreator(updated) });
});

router.put('/pricing', async (req, res) => {
  const { pricing } = req.body || {};
  const updated = await updateCreator(req.creatorId, {
    pricing: { ...req.creator.pricing, ...(pricing || {}) },
    hasSetupBookings: true,
  });
  return res.json({ creator: sanitizeCreator(updated) });
});

router.post('/brand-call', async (req, res) => {
  const { callerName, callType, dateLabel, timeRange, priceInr, message } = req.body || {};
  if (!callerName) return res.status(400).json({ error: 'Brand name is required.' });
  const booking = await createBooking(req.creatorId, {
    callerName: callerName.trim(),
    callerInitial: callerName.trim()[0].toUpperCase(),
    callerHandle: `@${callerName.trim().toLowerCase().replace(/\s+/g, '')}`,
    callerType: 'brand',
    memberSince: 'Brand Partner',
    bookingHistoryTag: 'Scheduled by you',
    callType: callType === 'Voice' ? 'Voice' : 'Video',
    durationMin: 30,
    priceInr: Number(priceInr) || 5000,
    dateBadgeTop: 'NEW',
    dateBadgeDay: '14',
    dateLabel: dateLabel || 'Wed, Oct 14',
    isoDate: '2026-10-14',
    timeRange: timeRange || '3:00 – 3:30 PM',
    status: 'upcoming',
    respondInLabel: '',
    conflictNotice: '',
    message: message || 'Brand collaboration strategy session.',
    startsInLabel: 'Scheduled',
    callState: 'scheduled',
  });
  return res.status(201).json({ booking });
});

router.post('/reset-demo', async (req, res) => {
  const { mode } = req.body || {};
  const updatedCreator = await updateCreator(req.creatorId, {
    hasSetupBookings: mode !== 'first-time',
    weeklyHours: getDefaultWeeklyHours(),
    unavailableDays: getDefaultUnavailableDays(),
  });
  const bookings = await resetCreatorBookingsDemo(req.creatorId);
  return res.json({ bookings, creator: sanitizeCreator(updatedCreator) });
});

module.exports = router;
