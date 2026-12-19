const mongoose = require('mongoose');

const timeRangeSchema = new mongoose.Schema(
  {
    start: { type: String, required: true },
    end: { type: String, required: true },
  },
  { _id: false }
);

const dayScheduleSchema = new mongoose.Schema(
  {
    day: { type: String, required: true },
    enabled: { type: Boolean, default: true },
    slots: { type: [timeRangeSchema], default: [] },
  },
  { _id: false }
);

const unavailableRangeSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    monthLabel: { type: String, required: true },
    dayRangeLabel: { type: String, required: true },
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
    note: { type: String, default: '' },
  },
  { _id: false }
);

const creatorSchema = new mongoose.Schema(
  {
    email: { type: String, index: true, sparse: true },
    phone: { type: String, index: true, sparse: true },
    passwordHash: { type: String, default: '' },
    resetTokenHash: { type: String, default: '' },
    resetTokenExpires: { type: Date, default: null },
    firstName: { type: String, default: 'Aanya' },
    lastName: { type: String, default: 'Kapoor' },
    username: { type: String, default: 'aanya', index: true },
    bookingSlug: { type: String, default: 'aisha' },
    avatarUrl: { type: String, default: '' },
    displayInitials: { type: String, default: 'AK' },
    accountName: { type: String, default: 'Karina Dang' },
    accountEmail: { type: String, default: 'karinadang.design@gmail.com' },
    websiteTheme: {
      color: { type: String, default: 'purple' },
      font: { type: String, default: 'Geist' },
    },
    hasCompletedOnboarding: { type: Boolean, default: false },
    hasSetupBookings: { type: Boolean, default: false },
    timezone: { type: String, default: 'Asia/Kolkata (IST)' },
    weeklyHours: { type: [dayScheduleSchema], default: [] },
    unavailableDays: { type: [unavailableRangeSchema], default: [] },
    bookingRules: {
      breakMinutes: { type: String, default: '15 min' },
      noticeHours: { type: String, default: '24 hours' },
      bookAheadDays: { type: String, default: '30 days ahead' },
    },
    pricing: {
      video30Enabled: { type: Boolean, default: true },
      video30Price: { type: Number, default: 1500 },
      voice15Enabled: { type: Boolean, default: true },
      voice15Price: { type: Number, default: 800 },
      brandCallEnabled: { type: Boolean, default: true },
      brandCallPrice: { type: Number, default: 5000 },
      aiAgentBrandCalls: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Creator', creatorSchema);
