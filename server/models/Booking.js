const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    creatorId: { type: String, required: true, index: true },
    callerName: { type: String, required: true },
    callerInitial: { type: String, required: true },
    callerHandle: { type: String, default: '' },
    callerType: { type: String, enum: ['fan', 'brand'], default: 'fan' },
    memberSince: { type: String, default: 'Fan since Aug 2026' },
    bookingHistoryTag: { type: String, default: 'First-time booking' },
    callType: { type: String, enum: ['Video', 'Voice'], default: 'Video' },
    durationMin: { type: Number, default: 30 },
    priceInr: { type: Number, default: 1500 },
    dateBadgeTop: { type: String, default: 'THU' },
    dateBadgeDay: { type: String, default: '8' },
    dateLabel: { type: String, default: 'Thu, Oct 8' },
    isoDate: { type: String, default: '2026-10-08' },
    timeRange: { type: String, default: '4:00 – 4:30 PM' },
    status: {
      type: String,
      enum: ['pending', 'upcoming', 'past', 'declined', 'cancelled'],
      default: 'pending',
    },
    respondInLabel: { type: String, default: 'Respond in 22h' },
    conflictNotice: { type: String, default: '' },
    message: { type: String, default: '' },
    startsInLabel: { type: String, default: '' },
    callState: { type: String, enum: ['scheduled', 'soon', 'live'], default: 'scheduled' },
    declineReason: { type: String, default: '' },
    declineNote: { type: String, default: '' },
    sendBookingLinkOnDecline: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Booking', bookingSchema);
