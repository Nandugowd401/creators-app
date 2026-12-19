const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const CreatorModel = require('../models/Creator');
const BookingModel = require('../models/Booking');
const { hashPassword } = require('../utils/authUtils');

const DB_FILE = path.join(__dirname, '..', 'data', 'db.json');

let useMongo = false;

function getDefaultWeeklyHours() {
  return [
    {
      day: 'Monday',
      enabled: true,
      slots: [
        { start: '10:00 AM', end: '1:00 PM' },
        { start: '3:00 PM', end: '6:00 PM' },
      ],
    },
    {
      day: 'Tuesday',
      enabled: true,
      slots: [
        { start: '10:00 AM', end: '1:00 PM' },
        { start: '2:00 PM', end: '6:00 PM' },
      ],
    },
    {
      day: 'Wednesday',
      enabled: true,
      slots: [{ start: '10:00 AM', end: '6:00 PM' }],
    },
    {
      day: 'Thursday',
      enabled: true,
      slots: [
        { start: '11:00 AM', end: '1:00 PM' },
        { start: '2:00 PM', end: '6:00 PM' },
      ],
    },
    {
      day: 'Friday',
      enabled: true,
      slots: [{ start: '10:00 AM', end: '4:00 PM' }],
    },
    {
      day: 'Saturday',
      enabled: true,
      slots: [{ start: '11:00 AM', end: '2:00 PM' }],
    },
    {
      day: 'Sunday',
      enabled: false,
      slots: [],
    },
  ];
}

function getDefaultUnavailableDays() {
  return [
    {
      id: 'unavail-1',
      monthLabel: 'OCT',
      dayRangeLabel: '15–18',
      startDate: '2026-10-15',
      endDate: '2026-10-18',
      note: 'Travelling',
    },
  ];
}

function getSeedBookings(creatorId) {
  return [
    {
      id: 'bk-priya',
      creatorId,
      callerName: 'Priya Sharma',
      callerInitial: 'P',
      callerHandle: '@priya.wellness',
      callerType: 'fan',
      memberSince: 'Fan since Aug 2026',
      bookingHistoryTag: 'First-time booking',
      callType: 'Video',
      durationMin: 30,
      priceInr: 1500,
      dateBadgeTop: 'THU',
      dateBadgeDay: '8',
      dateLabel: 'Thu, Oct 8',
      isoDate: '2026-10-08',
      timeRange: '4:00 – 4:30 PM',
      status: 'pending',
      respondInLabel: 'Respond in 22h',
      conflictNotice: '1 other request for this time · the first one you accept gets the slot',
      message:
        'Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.',
      startsInLabel: '',
      callState: 'scheduled',
    },
    {
      id: 'bk-rohan',
      creatorId,
      callerName: 'Rohan Mehta',
      callerInitial: 'R',
      callerHandle: '@rohan.lifts',
      callerType: 'fan',
      memberSince: 'Fan since May 2026',
      bookingHistoryTag: 'Booked 2 calls before',
      callType: 'Voice',
      durationMin: 15,
      priceInr: 800,
      dateBadgeTop: 'FRI',
      dateBadgeDay: '9',
      dateLabel: 'Fri, Oct 9',
      isoDate: '2026-10-09',
      timeRange: '11:00 – 11:15 AM',
      status: 'pending',
      respondInLabel: 'Respond in 40h',
      conflictNotice: '',
      message: 'Quick fitness Q&A, following up on your last reel.',
      startsInLabel: '',
      callState: 'scheduled',
    },
    {
      id: 'bk-nike',
      creatorId,
      callerName: 'Nike India',
      callerInitial: 'N',
      callerHandle: '@nike.collabs',
      callerType: 'brand',
      memberSince: 'Brand Partner',
      bookingHistoryTag: 'Verified brand · Campaign inquiry',
      callType: 'Video',
      durationMin: 30,
      priceInr: 5000,
      dateBadgeTop: 'FRI',
      dateBadgeDay: '9',
      dateLabel: 'Fri, Oct 9',
      isoDate: '2026-10-09',
      timeRange: '3:00 – 3:30 PM',
      status: 'pending',
      respondInLabel: 'Respond in 18h',
      conflictNotice: '',
      message: 'Nike wants a collab call to discuss the Festive Run Q4 creator campaign.',
      startsInLabel: '',
      callState: 'scheduled',
    },
    {
      id: 'bk-zomato',
      creatorId,
      callerName: 'Zomato',
      callerInitial: 'Z',
      callerHandle: '@zomato.brand',
      callerType: 'brand',
      memberSince: 'Brand Partner',
      bookingHistoryTag: 'AI agent pre-screened',
      callType: 'Video',
      durationMin: 30,
      priceInr: 6500,
      dateBadgeTop: 'MON',
      dateBadgeDay: '12',
      dateLabel: 'Mon, Oct 12',
      isoDate: '2026-10-12',
      timeRange: '2:00 – 2:30 PM',
      status: 'pending',
      respondInLabel: 'Respond in 31h',
      conflictNotice: '',
      message: 'Budget ₹1.2L for 2 reels + 3 stories around healthy weekday lunches.',
      startsInLabel: '',
      callState: 'scheduled',
    },
    {
      id: 'bk-kabir',
      creatorId,
      callerName: 'Kabir Singh',
      callerInitial: 'K',
      callerHandle: '@kabir.s',
      callerType: 'fan',
      memberSince: 'Fan since Jan 2026',
      bookingHistoryTag: 'Booked 1 call before',
      callType: 'Video',
      durationMin: 30,
      priceInr: 1500,
      dateBadgeTop: 'TODAY',
      dateBadgeDay: '5',
      dateLabel: 'Today',
      isoDate: '2026-10-05',
      timeRange: '4:00 – 4:30 PM',
      status: 'upcoming',
      respondInLabel: '',
      conflictNotice: '',
      message: 'Looking forward to discussing mindful productivity & content consistency.',
      startsInLabel: 'Starts in 2h 15m',
      callState: 'scheduled',
    },
    {
      id: 'bk-ananya',
      creatorId,
      callerName: 'Ananya Rao',
      callerInitial: 'A',
      callerHandle: '@ananya.rao',
      callerType: 'fan',
      memberSince: 'Fan since Mar 2026',
      bookingHistoryTag: 'Booked 3 calls before',
      callType: 'Voice',
      durationMin: 15,
      priceInr: 800,
      dateBadgeTop: 'WED',
      dateBadgeDay: '7',
      dateLabel: 'Wed, Oct 21',
      isoDate: '2026-10-21',
      timeRange: '6:00 – 6:15 PM',
      status: 'upcoming',
      respondInLabel: '',
      conflictNotice: '',
      message: 'Checking in on the 30-day mobility routine!',
      startsInLabel: '',
      callState: 'scheduled',
    },
    {
      id: 'bk-meera',
      creatorId,
      callerName: 'Meera Iyer',
      callerInitial: 'M',
      callerHandle: '@meera.iyer',
      callerType: 'fan',
      memberSince: 'Fan since Jul 2026',
      bookingHistoryTag: 'First-time booking',
      callType: 'Video',
      durationMin: 30,
      priceInr: 1500,
      dateBadgeTop: 'SAT',
      dateBadgeDay: '10',
      dateLabel: 'Sat, Oct 10',
      isoDate: '2026-10-10',
      timeRange: '12:00 – 12:30 PM',
      status: 'upcoming',
      respondInLabel: '',
      conflictNotice: '',
      message: 'Need advice on launching my weekend yoga community.',
      startsInLabel: '',
      callState: 'scheduled',
    },
    {
      id: 'bk-mamaearth',
      creatorId,
      callerName: 'Mamaearth',
      callerInitial: 'M',
      callerHandle: '@mamaearth.in',
      callerType: 'brand',
      memberSince: 'Brand Partner',
      bookingHistoryTag: 'AI agent pre-screened',
      callType: 'Video',
      durationMin: 30,
      priceInr: 5000,
      dateBadgeTop: 'THU',
      dateBadgeDay: '22',
      dateLabel: 'Thu, Oct 22',
      isoDate: '2026-10-22',
      timeRange: '2:00 – 2:30 PM',
      status: 'upcoming',
      respondInLabel: '',
      conflictNotice: '',
      message: 'Discussing winter skincare creator partnership.',
      startsInLabel: '',
      callState: 'scheduled',
    },
    {
      id: 'bk-past-1',
      creatorId,
      callerName: 'Devika Nair',
      callerInitial: 'D',
      callerHandle: '@devika.n',
      callerType: 'fan',
      memberSince: 'Fan since Feb 2026',
      bookingHistoryTag: 'Completed',
      callType: 'Video',
      durationMin: 30,
      priceInr: 1500,
      dateBadgeTop: 'SEP',
      dateBadgeDay: '29',
      dateLabel: 'Tue, Sep 29',
      isoDate: '2026-09-29',
      timeRange: '5:00 – 5:30 PM',
      status: 'past',
      respondInLabel: '',
      conflictNotice: '',
      message: 'Thank you so much for the studio workflow tips!',
      startsInLabel: 'Completed',
      callState: 'scheduled',
    },
    {
      id: 'bk-past-2',
      creatorId,
      callerName: 'Lenskart',
      callerInitial: 'L',
      callerHandle: '@lenskart',
      callerType: 'brand',
      memberSince: 'Brand Partner',
      bookingHistoryTag: 'Completed · AI summary',
      callType: 'Video',
      durationMin: 30,
      priceInr: 5000,
      dateBadgeTop: 'SEP',
      dateBadgeDay: '25',
      dateLabel: 'Fri, Sep 25',
      isoDate: '2026-09-25',
      timeRange: '3:00 – 3:30 PM',
      status: 'past',
      respondInLabel: '',
      conflictNotice: '',
      message: 'AI agent captured timeline (Oct 15) and deliverables (1 reel + link).',
      startsInLabel: 'Completed',
      callState: 'scheduled',
    },
  ];
}

function createInitialCreator(overrides = {}) {
  return {
    id: overrides.id || `cr_${Date.now()}`,
    email: overrides.email || null,
    phone: overrides.phone || null,
    passwordHash: overrides.passwordHash || '',
    firstName: overrides.firstName || 'Aanya',
    lastName: overrides.lastName || 'Kapoor',
    username: overrides.username || 'aanya',
    bookingSlug: overrides.bookingSlug || 'aisha',
    avatarUrl: overrides.avatarUrl || '',
    displayInitials: overrides.displayInitials || 'AK',
    accountName: overrides.accountName || 'Karina Dang',
    accountEmail: overrides.accountEmail || 'karinadang.design@gmail.com',
    websiteTheme: overrides.websiteTheme || { color: 'purple', font: 'Geist' },
    hasCompletedOnboarding: overrides.hasCompletedOnboarding ?? false,
    hasSetupBookings: overrides.hasSetupBookings ?? true,
    timezone: 'Asia/Kolkata (IST)',
    weeklyHours: getDefaultWeeklyHours(),
    unavailableDays: getDefaultUnavailableDays(),
    bookingRules: {
      breakMinutes: '15 min',
      noticeHours: '24 hours',
      bookAheadDays: '30 days ahead',
    },
    pricing: {
      video30Enabled: true,
      video30Price: 1500,
      voice15Enabled: true,
      voice15Price: 800,
      brandCallEnabled: true,
      brandCallPrice: 5000,
      aiAgentBrandCalls: true,
    },
  };
}

function ensureJsonFile() {
  const dir = path.dirname(DB_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DB_FILE)) {
    const demoCreator = createInitialCreator({
      id: 'creator-aanya',
      email: 'aanya@example.com',
      phone: '+91 98765 43210',
      passwordHash: hashPassword('Password@123'),
      firstName: 'Aanya',
      lastName: 'Kapoor',
      username: 'aanya',
      bookingSlug: 'aisha',
      displayInitials: 'AK',
      accountName: 'Karina Dang',
      accountEmail: 'karinadang.design@gmail.com',
      hasCompletedOnboarding: true,
      hasSetupBookings: true,
    });
    const initial = {
      creators: [demoCreator],
      bookings: getSeedBookings(demoCreator.id),
      reservedUsernames: ['aanya', 'creators', 'admin'],
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2));
  }
}

function readJsonDb() {
  ensureJsonFile();
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
}

function writeJsonDb(data) {
  ensureJsonFile();
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

async function initStore() {
  const uri = process.env.MONGODB_URI;
  if (uri && uri.trim()) {
    try {
      await mongoose.connect(uri.trim(), { serverSelectionTimeoutMS: 3000 });
      useMongo = true;
      console.log('[DB] Connected to MongoDB');
      const existing = await CreatorModel.findOne({ email: 'aanya@example.com' });
      if (!existing) {
        const created = await CreatorModel.create(
          createInitialCreator({
            email: 'aanya@example.com',
            phone: '+91 98765 43210',
            passwordHash: hashPassword('Password@123'),
            hasCompletedOnboarding: true,
            hasSetupBookings: true,
          })
        );
        const seeds = getSeedBookings(String(created._id)).map(({ id, ...rest }) => rest);
        await BookingModel.insertMany(seeds);
      }
      return;
    } catch (err) {
      console.warn('[DB] MongoDB unavailable, falling back to local JSON store:', err.message);
      useMongo = false;
    }
  } else {
    console.log('[DB] No MONGODB_URI set — using persistent local JSON store (server/data/db.json)');
  }
  ensureJsonFile();
}

function normalizeBooking(doc) {
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  const id = obj._id ? String(obj._id) : obj.id;
  return { ...obj, id };
}

function isUsingMongo() {
  return useMongo;
}

async function findCreatorByEmail(email) {
  const normalized = String(email || '').trim().toLowerCase();
  if (useMongo) return CreatorModel.findOne({ email: normalized });
  const db = readJsonDb();
  return db.creators.find((c) => (c.email || '').toLowerCase() === normalized) || null;
}

async function findCreatorByPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '').slice(-10);
  if (useMongo) {
    const all = await CreatorModel.find({});
    return all.find((c) => (c.phone || '').replace(/\D/g, '').slice(-10) === digits) || null;
  }
  const db = readJsonDb();
  return db.creators.find((c) => (c.phone || '').replace(/\D/g, '').slice(-10) === digits) || null;
}

async function findCreatorById(id) {
  if (useMongo) return CreatorModel.findById(id);
  const db = readJsonDb();
  return db.creators.find((c) => c.id === id) || null;
}

async function findCreatorByUsernameOrSlug(slug) {
  const s = String(slug || '').trim().toLowerCase();
  if (useMongo) {
    return CreatorModel.findOne({ $or: [{ username: s }, { bookingSlug: s }] });
  }
  const db = readJsonDb();
  return (
    db.creators.find(
      (c) => (c.username || '').toLowerCase() === s || (c.bookingSlug || '').toLowerCase() === s
    ) || db.creators[0]
  );
}

async function createCreator(payload) {
  const newCreatorData = createInitialCreator({
    ...payload,
    id: `cr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    hasCompletedOnboarding: payload.hasCompletedOnboarding ?? false,
    hasSetupBookings: payload.hasSetupBookings ?? false,
  });

  if (useMongo) {
    const created = await CreatorModel.create(newCreatorData);
    const seeds = getSeedBookings(String(created._id)).map(({ id, ...rest }) => rest);
    await BookingModel.insertMany(seeds);
    return created;
  }

  const db = readJsonDb();
  db.creators.push(newCreatorData);
  db.bookings.push(...getSeedBookings(newCreatorData.id));
  writeJsonDb(db);
  return newCreatorData;
}

async function updateCreator(id, updates) {
  if (useMongo) {
    return CreatorModel.findByIdAndUpdate(id, { $set: updates }, { new: true });
  }
  const db = readJsonDb();
  const idx = db.creators.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  db.creators[idx] = { ...db.creators[idx], ...updates };
  writeJsonDb(db);
  return db.creators[idx];
}

async function isUsernameTaken(username, excludeCreatorId = null) {
  const clean = String(username || '').trim().toLowerCase();
  if (!clean) return false;
  if (useMongo) {
    const match = await CreatorModel.findOne({ username: clean });
    if (match && String(match._id) !== String(excludeCreatorId)) return true;
    return clean === 'aanya' && !excludeCreatorId;
  }
  const db = readJsonDb();
  const match = db.creators.find(
    (c) => (c.username || '').toLowerCase() === clean && c.id !== excludeCreatorId
  );
  if (match) return true;
  return false;
}

async function getBookingsForCreator(creatorId) {
  if (useMongo) {
    const rows = await BookingModel.find({ creatorId: String(creatorId) }).sort({ createdAt: 1 });
    return rows.map(normalizeBooking);
  }
  const db = readJsonDb();
  return db.bookings.filter((b) => b.creatorId === creatorId);
}

async function updateBooking(creatorId, bookingId, updates) {
  if (useMongo) {
    const doc = await BookingModel.findOneAndUpdate(
      { _id: bookingId, creatorId: String(creatorId) },
      { $set: updates },
      { new: true }
    );
    return doc ? normalizeBooking(doc) : null;
  }
  const db = readJsonDb();
  const idx = db.bookings.findIndex((b) => b.id === bookingId && b.creatorId === creatorId);
  if (idx === -1) return null;
  db.bookings[idx] = { ...db.bookings[idx], ...updates };
  writeJsonDb(db);
  return db.bookings[idx];
}

async function createBooking(creatorId, payload) {
  const docData = {
    id: `bk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    creatorId: String(creatorId),
    ...payload,
  };
  if (useMongo) {
    const created = await BookingModel.create(docData);
    return normalizeBooking(created);
  }
  const db = readJsonDb();
  db.bookings.unshift(docData);
  writeJsonDb(db);
  return docData;
}

async function cancelAllUpcomingBookings(creatorId) {
  if (useMongo) {
    await BookingModel.updateMany(
      { creatorId: String(creatorId), status: 'upcoming' },
      { $set: { status: 'cancelled' } }
    );
    return getBookingsForCreator(creatorId);
  }
  const db = readJsonDb();
  db.bookings = db.bookings.map((b) =>
    b.creatorId === creatorId && b.status === 'upcoming' ? { ...b, status: 'cancelled' } : b
  );
  writeJsonDb(db);
  return db.bookings.filter((b) => b.creatorId === creatorId);
}

async function resetCreatorBookingsDemo(creatorId) {
  const seeds = getSeedBookings(String(creatorId));
  if (useMongo) {
    await BookingModel.deleteMany({ creatorId: String(creatorId) });
    await BookingModel.insertMany(seeds.map(({ id, ...rest }) => rest));
    return getBookingsForCreator(creatorId);
  }
  const db = readJsonDb();
  db.bookings = db.bookings.filter((b) => b.creatorId !== creatorId);
  db.bookings.push(...seeds);
  writeJsonDb(db);
  return seeds;
}

module.exports = {
  initStore,
  isUsingMongo,
  getDefaultWeeklyHours,
  getDefaultUnavailableDays,
  findCreatorByEmail,
  findCreatorByPhone,
  findCreatorById,
  findCreatorByUsernameOrSlug,
  createCreator,
  updateCreator,
  isUsernameTaken,
  getBookingsForCreator,
  updateBooking,
  createBooking,
  cancelAllUpcomingBookings,
  resetCreatorBookingsDemo,
};
