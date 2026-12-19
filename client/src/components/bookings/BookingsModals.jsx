import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  CreditCard,
  Mic,
  MicOff,
  PhoneOff,
  Sparkles,
  Video,
  VideoOff,
  X,
} from 'lucide-react';

/* ── Fan / Brand Request Side Panel (Page 48) ───────────────────────────────────────────── */
export function RequestDetailDrawer({ booking, onClose, onAccept, onDecline }) {
  if (!booking) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(24,23,29,0.28)',
        display: 'flex',
        justifyContent: 'flex-end',
        zIndex: 950,
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 430,
          maxWidth: '100%',
          height: '100%',
          background: '#ffffff',
          boxShadow: '-12px 0 40px rgba(24,23,29,0.14)',
          display: 'flex',
          flexDirection: 'column',
          animation: 'modalFadeIn 0.16s ease-out',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '24px 24px 18px',
            borderBottom: '1px solid #ecebf0',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', gap: 14 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                background: '#f2f1f5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: 16,
                color: '#353241',
                flexShrink: 0,
              }}
            >
              {booking.callerInitial}
            </div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#18171d' }}>
                {booking.callerName}
              </div>
              <div style={{ fontSize: 12.5, color: '#6c6c77', marginTop: 2 }}>
                {booking.callerHandle} · {booking.memberSince}
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                <span
                  style={{
                    fontSize: 11.5,
                    fontWeight: 500,
                    background: '#f5f6f9',
                    color: '#353241',
                    borderRadius: 6,
                    padding: '4px 9px',
                  }}
                >
                  {booking.bookingHistoryTag}
                </span>
                {booking.respondInLabel && (
                  <span
                    style={{
                      fontSize: 11.5,
                      fontWeight: 600,
                      background: '#fff4e5',
                      color: '#b06810',
                      borderRadius: 6,
                      padding: '4px 9px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <Clock size={12} />
                    {booking.respondInLabel}
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#5f5f69', padding: 4 }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Details Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 24, display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div style={{ display: 'flex', gap: 12 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 9,
                background: '#f5f6f9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Video size={16} color="#5f5f69" />
            </div>
            <div>
              <div style={{ fontSize: 12, color: '#8a8a96', marginBottom: 2 }}>Call</div>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#18171d' }}>
                {booking.callType} call · {booking.durationMin} min
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 9,
                background: '#f5f6f9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Calendar size={16} color="#5f5f69" />
            </div>
            <div>
              <div style={{ fontSize: 12, color: '#8a8a96', marginBottom: 2 }}>When</div>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#18171d' }}>
                {booking.dateLabel} · {booking.timeRange} IST
              </div>
              {booking.conflictNotice && (
                <div style={{ fontSize: 12, color: '#6c6c77', marginTop: 4 }}>
                  {booking.conflictNotice}
                </div>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 9,
                background: '#f5f6f9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <CreditCard size={16} color="#5f5f69" />
            </div>
            <div>
              <div style={{ fontSize: 12, color: '#8a8a96', marginBottom: 2 }}>Payment</div>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#18171d' }}>
                ₹{Number(booking.priceInr).toLocaleString('en-IN')} paid
              </div>
              <div style={{ fontSize: 12.5, color: '#6c6c77', marginTop: 3, lineHeight: 1.45 }}>
                Held safely until you accept. Refunded to {booking.callerName.split(' ')[0]} automatically if you decline.
              </div>
            </div>
          </div>

          {booking.message && (
            <div
              style={{
                background: '#f5f6f9',
                borderRadius: 12,
                padding: 16,
              }}
            >
              <div style={{ fontSize: 12, color: '#8a8a96', marginBottom: 6 }}>
                Message from {booking.callerName.split(' ')[0]}
              </div>
              <div style={{ fontSize: 13.5, color: '#18171d', lineHeight: 1.55 }}>
                “{booking.message}”
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {booking.status === 'pending' && (
          <div
            style={{
              padding: '16px 24px',
              borderTop: '1px solid #ecebf0',
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 10,
            }}
          >
            <button
              type="button"
              onClick={() => onDecline(booking)}
              className="btn-outline"
              style={{ color: '#d9383e', borderColor: '#f3d0d2' }}
            >
              Decline
            </button>
            <button type="button" onClick={() => onAccept(booking)} className="btn-dark">
              Accept
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Decline Request Modal (Page 50) ─────────────────────────────────────────────────────── */
const DECLINE_REASONS = [
  "I’m not available then",
  'Not something I offer',
  'Fully booked this week',
  'Other',
];

export function DeclineRequestModal({ booking, onCancel, onConfirm }) {
  const [reason, setReason] = useState(DECLINE_REASONS[0]);
  const [note, setNote] = useState('');
  const [sendBookingLink, setSendBookingLink] = useState(true);

  if (!booking) return null;
  const firstName = booking.callerName.split(' ')[0];

  return (
    <div className="modal-backdrop">
      <div className="modal-card" style={{ width: 510, padding: '24px 26px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, margin: '0 0 4px', color: '#18171d' }}>
              Decline {firstName}’s request?
            </h2>
            <div style={{ fontSize: 13, color: '#6c6c77' }}>
              {booking.dateLabel} · {booking.timeRange.split('–')[0].trim()} · {booking.callType} ·{' '}
              {booking.durationMin} min · ₹{Number(booking.priceInr).toLocaleString('en-IN')}
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            style={{ background: 'none', border: 'none', color: '#5f5f69', padding: 4 }}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ fontSize: 13, fontWeight: 600, color: '#18171d', marginBottom: 10 }}>
          Reason
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
          {DECLINE_REASONS.map((r) => {
            const active = r === reason;
            return (
              <button
                key={r}
                type="button"
                onClick={() => setReason(r)}
                style={{
                  padding: '8px 14px',
                  borderRadius: 9,
                  fontSize: 13,
                  fontWeight: 500,
                  background: active ? '#18171d' : '#ffffff',
                  color: active ? '#ffffff' : '#353241',
                  border: `1px solid ${active ? '#18171d' : '#e2e0e6'}`,
                }}
              >
                {r}
              </button>
            );
          })}
        </div>

        <div style={{ fontSize: 13, fontWeight: 600, color: '#18171d', marginBottom: 4 }}>
          Message for {firstName}{' '}
          <span style={{ fontWeight: 400, color: '#8a8a96' }}>(optional)</span>
        </div>
        <div style={{ fontSize: 12.5, color: '#6c6c77', marginBottom: 8 }}>
          {firstName} will see this. A short note on why helps.
        </div>
        <div style={{ position: 'relative', marginBottom: 16 }}>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value.slice(0, 300))}
            rows={3}
            placeholder={`e.g. “So sorry ${firstName}, I’m travelling that day — would love to chat another time!”`}
            style={{
              width: '100%',
              borderRadius: 10,
              border: '1.5px solid #18171d',
              padding: '10px 12px 24px',
              fontSize: 13.5,
              resize: 'none',
              outline: 'none',
            }}
          />
          <span
            style={{
              position: 'absolute',
              right: 12,
              bottom: 8,
              fontSize: 11.5,
              color: '#8a8a96',
            }}
          >
            {note.length} / 300
          </span>
        </div>

        <label
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 10,
            cursor: 'pointer',
            marginBottom: 16,
          }}
        >
          <input
            type="checkbox"
            checked={sendBookingLink}
            onChange={(e) => setSendBookingLink(e.target.checked)}
            style={{ width: 16, height: 16, accentColor: '#18171d', marginTop: 2 }}
          />
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#18171d' }}>
              Send my booking link so {firstName} can pick another time
            </div>
            <div style={{ fontSize: 12, color: '#6c6c77' }}>
              They’ll see your open times for the next 30 days.
            </div>
          </div>
        </label>

        <div
          style={{
            background: '#f5f6f9',
            borderRadius: 10,
            padding: '11px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            fontSize: 12.5,
            color: '#5f5f69',
            marginBottom: 20,
          }}
        >
          <CreditCard size={15} />
          <span>
            {firstName} gets ₹{Number(booking.priceInr).toLocaleString('en-IN')} back
            automatically. The slot opens up for others.
          </span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button type="button" onClick={onCancel} className="btn-outline">
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm({ reason, note, sendBookingLink })}
            className="btn-danger"
          >
            Decline request
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Cancel All Upcoming Calls Confirmation Modal (Page 58) ──────────────────────────────── */
export function CancelAllModal({ count, onCancel, onConfirm }) {
  return (
    <div className="modal-backdrop">
      <div className="modal-card" style={{ width: 420, padding: 24 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, margin: '0 0 8px', color: '#18171d' }}>
          Cancel all {count} upcoming calls?
        </h2>
        <p style={{ fontSize: 13.5, color: '#5f5f69', lineHeight: 1.5, margin: '0 0 20px' }}>
          Every fan and brand will be notified and refunded automatically, and your booking link will
          be shared so they can pick another time.
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button type="button" onClick={onCancel} className="btn-outline">
            Keep calls
          </button>
          <button type="button" onClick={onConfirm} className="btn-danger">
            Cancel all upcoming calls
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Call Lobby / Live Call Room Modal ───────────────────────────────────────────────────── */
export function CallLobbyModal({ call, onClose }) {
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [joined, setJoined] = useState(call?.type === 'live');

  if (!call) return null;

  return (
    <div className="modal-backdrop">
      <div className="modal-card" style={{ width: 520, padding: 24, background: '#18171d', color: '#ffffff', borderColor: '#2e2d38' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 11, color: joined ? '#ff7c77' : '#a09fa8', fontWeight: 700 }}>
              {joined ? '● LIVE CALL IN PROGRESS' : 'CALL LOBBY'}
            </div>
            <div style={{ fontSize: 17, fontWeight: 700, marginTop: 2 }}>
              {call.callerName} · {call.callType} · {call.durationMin} min
            </div>
          </div>
          <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', color: '#a09fa8' }}>
            <X size={18} />
          </button>
        </div>

        <div
          style={{
            height: 240,
            borderRadius: 14,
            background: 'linear-gradient(145deg, #25242d, #111015)',
            border: '1px solid #302e3a',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            marginBottom: 18,
          }}
        >
          <div
            style={{
              width: 66,
              height: 66,
              borderRadius: '50%',
              background: '#353241',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 24,
              fontWeight: 700,
            }}
          >
            {call.callerInitial || 'K'}
          </div>
          <div style={{ fontSize: 13.5, color: '#d0cfd8' }}>
            {joined
              ? `Connected with ${call.callerName}`
              : camOn
              ? 'Camera & mic ready in lobby'
              : 'Camera is turned off'}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 12 }}>
          <button
            type="button"
            onClick={() => setMicOn((v) => !v)}
            style={{
              padding: '10px 16px',
              borderRadius: 10,
              border: '1px solid #3a3846',
              background: micOn ? '#2b2934' : '#d9423e',
              color: '#ffffff',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              fontSize: 13,
            }}
          >
            {micOn ? <Mic size={15} /> : <MicOff size={15} />}
            <span>{micOn ? 'Mute' : 'Unmuted off'}</span>
          </button>
          <button
            type="button"
            onClick={() => setCamOn((v) => !v)}
            style={{
              padding: '10px 16px',
              borderRadius: 10,
              border: '1px solid #3a3846',
              background: camOn ? '#2b2934' : '#d9423e',
              color: '#ffffff',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              fontSize: 13,
            }}
          >
            {camOn ? <Video size={15} /> : <VideoOff size={15} />}
            <span>{camOn ? 'Camera on' : 'Camera off'}</span>
          </button>
          {!joined ? (
            <button
              type="button"
              onClick={() => setJoined(true)}
              style={{
                padding: '10px 20px',
                borderRadius: 10,
                border: 'none',
                background: '#208e4d',
                color: '#ffffff',
                fontWeight: 600,
                fontSize: 13,
              }}
            >
              Join call
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '10px 20px',
                borderRadius: 10,
                border: 'none',
                background: '#d9423e',
                color: '#ffffff',
                fontWeight: 600,
                fontSize: 13,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <PhoneOff size={15} />
              <span>End call</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── AI Agent Summary Drawer (Zomato & Lenskart) ─────────────────────────────────────────── */
export function AiBrandCallsModal({ items, onClose }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" style={{ width: 480, padding: 24 }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={18} color="#18171d" />
            <h2 style={{ fontSize: 17, fontWeight: 700, margin: 0 }}>AI Agent Brand Summaries</h2>
          </div>
          <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', color: '#5f5f69' }}>
            <X size={18} />
          </button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {items.map((item) => (
            <div
              key={item.id}
              style={{
                border: '1px solid #e2e0e6',
                borderRadius: 12,
                padding: 14,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <strong style={{ fontSize: 14 }}>{item.brand}</strong>
                <span style={{ fontSize: 11.5, color: '#208e4d', fontWeight: 600 }}>{item.status}</span>
              </div>
              <p style={{ margin: 0, fontSize: 13, color: '#5f5f69', lineHeight: 1.5 }}>
                {item.summary}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
