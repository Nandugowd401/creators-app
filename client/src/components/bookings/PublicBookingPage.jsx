import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, CheckCircle2, Clock, Phone, Video } from 'lucide-react';
import { api } from '../../services/api';

export default function PublicBookingPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [creator, setCreator] = useState(null);
  const [callerType, setCallerType] = useState('fan');
  const [callType, setCallType] = useState('Video');
  const [dateLabel, setDateLabel] = useState('Tue, Oct 13');
  const [timeRange, setTimeRange] = useState('11:00 – 11:30 AM');
  const [callerName, setCallerName] = useState('');
  const [callerHandle, setCallerHandle] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    api
      .getPublicCreator(slug || 'aisha')
      .then((res) => setCreator(res.creator))
      .catch(() => {});
  }, [slug]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!callerName.trim()) return;
    await api.submitPublicBooking(slug || 'aisha', {
      callerName,
      callerHandle,
      callerType,
      callType,
      dateLabel,
      timeRange,
      message,
    });
    setSubmitted(true);
  };

  const price =
    callerType === 'brand'
      ? creator?.pricing?.brandCallPrice || 5000
      : callType === 'Voice'
      ? creator?.pricing?.voice15Price || 800
      : creator?.pricing?.video30Price || 1500;

  return (
    <div style={{ minHeight: '100vh', background: '#f8f8fa', padding: '32px 20px' }}>
      <div style={{ maxWidth: 560, margin: '0 auto' }}>
        <button
          type="button"
          onClick={() => navigate('/bookings')}
          style={{
            background: 'none',
            border: 'none',
            padding: 0,
            fontSize: 13,
            fontWeight: 600,
            color: '#5f5f69',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            marginBottom: 16,
          }}
        >
          <ArrowLeft size={14} />
          <span>Back to Creator Dashboard</span>
        </button>

        <div
          style={{
            background: '#ffffff',
            border: '1px solid #e2e0e6',
            borderRadius: 18,
            padding: 28,
            boxShadow: '0 8px 28px rgba(24,23,29,0.06)',
          }}
        >
          {submitted ? (
            <div style={{ textAlign: 'center', padding: '20px 10px' }}>
              <CheckCircle2 size={44} color="#208e4d" style={{ marginBottom: 12 }} />
              <h2 style={{ fontSize: 20, fontWeight: 700, margin: '0 0 8px' }}>
                Request sent to {creator?.firstName || 'Aanya'}!
              </h2>
              <p style={{ fontSize: 13.5, color: '#5f5f69', lineHeight: 1.5, margin: '0 0 22px' }}>
                Your payment of ₹{price.toLocaleString('en-IN')} is held safely until{' '}
                {creator?.firstName || 'Aanya'} accepts. You can now see this request inside
                Bookings → Needs your response.
              </p>
              <button
                type="button"
                onClick={() => navigate('/bookings')}
                className="btn-dark"
              >
                View in Creator Bookings
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                <div
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: '50%',
                    background: '#18171d',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: 16,
                  }}
                >
                  {(creator?.firstName || 'A')[0]}
                </div>
                <div>
                  <h1 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>
                    Book a 1:1 call with {creator?.firstName || 'Aanya'}{' '}
                    {creator?.lastName || 'Kapoor'}
                  </h1>
                  <div style={{ fontSize: 12.5, color: '#6c6c77' }}>
                    creator.link/{slug || 'aisha'} · {creator?.timezone || 'Asia/Kolkata (IST)'}
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 8 }}>I am booking as</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {[
                    { id: 'fan', label: 'Fan / Mentee' },
                    { id: 'brand', label: 'Brand / Agency' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setCallerType(opt.id)}
                      style={{
                        padding: '10px 12px',
                        borderRadius: 10,
                        border: `1.5px solid ${callerType === opt.id ? '#18171d' : '#e2e0e6'}`,
                        background: callerType === opt.id ? '#f5f6f9' : '#ffffff',
                        fontWeight: 600,
                        fontSize: 13,
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 8 }}>Call format</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {[
                    { id: 'Video', label: 'Video · 30 min', icon: Video },
                    { id: 'Voice', label: 'Voice · 15 min', icon: Phone },
                  ].map((fmt) => {
                    const Icon = fmt.icon;
                    return (
                      <button
                        key={fmt.id}
                        type="button"
                        onClick={() => setCallType(fmt.id)}
                        style={{
                          padding: '10px 12px',
                          borderRadius: 10,
                          border: `1.5px solid ${callType === fmt.id ? '#18171d' : '#e2e0e6'}`,
                          background: callType === fmt.id ? '#f5f6f9' : '#ffffff',
                          fontWeight: 600,
                          fontSize: 13,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 7,
                        }}
                      >
                        <Icon size={14} />
                        <span>{fmt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
                <div>
                  <label style={{ fontSize: 12.5, fontWeight: 600, display: 'block', marginBottom: 6 }}>
                    Date
                  </label>
                  <select
                    value={dateLabel}
                    onChange={(e) => setDateLabel(e.target.value)}
                    style={{ width: '100%', height: 40, borderRadius: 10, border: '1px solid #e2e0e6', padding: '0 10px' }}
                  >
                    <option value="Tue, Oct 13">Tue, Oct 13</option>
                    <option value="Wed, Oct 14">Wed, Oct 14</option>
                    <option value="Mon, Oct 19">Mon, Oct 19</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 12.5, fontWeight: 600, display: 'block', marginBottom: 6 }}>
                    Time
                  </label>
                  <select
                    value={timeRange}
                    onChange={(e) => setTimeRange(e.target.value)}
                    style={{ width: '100%', height: 40, borderRadius: 10, border: '1px solid #e2e0e6', padding: '0 10px' }}
                  >
                    <option value="11:00 – 11:30 AM">11:00 – 11:30 AM</option>
                    <option value="3:00 – 3:30 PM">3:00 – 3:30 PM</option>
                    <option value="4:30 – 5:00 PM">4:30 – 5:00 PM</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
                <div>
                  <label style={{ fontSize: 12.5, fontWeight: 600, display: 'block', marginBottom: 6 }}>
                    Your name
                  </label>
                  <input
                    required
                    value={callerName}
                    onChange={(e) => setCallerName(e.target.value)}
                    placeholder="e.g. Kabir Mehra"
                    style={{ width: '100%', height: 40, borderRadius: 10, border: '1px solid #e2e0e6', padding: '0 12px' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12.5, fontWeight: 600, display: 'block', marginBottom: 6 }}>
                    Instagram / Handle
                  </label>
                  <input
                    value={callerHandle}
                    onChange={(e) => setCallerHandle(e.target.value)}
                    placeholder="@kabir"
                    style={{ width: '100%', height: 40, borderRadius: 10, border: '1px solid #e2e0e6', padding: '0 12px' }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: 18 }}>
                <label style={{ fontSize: 12.5, fontWeight: 600, display: 'block', marginBottom: 6 }}>
                  What would you like to discuss?
                </label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share a quick note..."
                  style={{ width: '100%', borderRadius: 10, border: '1px solid #e2e0e6', padding: 12, resize: 'none' }}
                />
              </div>

              <button type="submit" className="btn-dark" style={{ width: '100%', height: 44 }}>
                Request call · ₹{price.toLocaleString('en-IN')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
