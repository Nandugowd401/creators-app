import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Bell,
  Calendar,
  Check,
  ChevronRight,
  Clock,
  Copy,
  ExternalLink,
  Gem,
  Link2,
  MoreHorizontal,
  Phone,
  Sparkles,
  TrendingUp,
  Video,
  X,
} from 'lucide-react';
import DashboardShell from '../layout/DashboardShell';
import {
  AiBrandCallsModal,
  CallLobbyModal,
  CancelAllModal,
  DeclineRequestModal,
  RequestDetailDrawer,
} from './BookingsModals';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function BookingsPage() {
  const navigate = useNavigate();
  const { creator, setCreator } = useAuth();

  const [bookings, setBookings] = useState([]);
  const [summary, setSummary] = useState({
    needsResponseCount: 0,
    pendingFans: 0,
    pendingBrands: 0,
    upcomingThisWeek: 0,
    nextCallSummary: 'Next: Today, 4:00 PM',
    earnedOctInr: 24300,
    earnedDeltaLabel: '+18% vs September',
  });
  const [aiBrandCalls, setAiBrandCalls] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters & interactive panels
  const [callerFilter, setCallerFilter] = useState('all'); // 'all' | 'fans' | 'brands'
  const [showPastCalls, setShowPastCalls] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [declineTarget, setDeclineTarget] = useState(null);
  const [showCancelAllModal, setShowCancelAllModal] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
  const [showBrandModal, setShowBrandModal] = useState(false);
  const [openMenuId, setOpenMenuId] = useState(null);

  // Page 44 / 45 / 46 / 78 / 79 live timing simulation state
  const [nextCallMode, setNextCallMode] = useState('scheduled'); // 'scheduled' (2h 15m) | 'soon' (8 min) | 'live' (Live now)
  const [globalAlert, setGlobalAlert] = useState(null);
  const [activeLobbyCall, setActiveLobbyCall] = useState(null);

  // Bottom green toast (Page 57)
  const [toast, setToast] = useState(null); // { text, undoBookingId? }
  const [copiedLink, setCopiedLink] = useState(false);

  // Brand schedule form
  const [brandForm, setBrandForm] = useState({
    callerName: '',
    callType: 'Video',
    dateLabel: 'Wed, Oct 14',
    timeRange: '3:00 – 3:30 PM',
    priceInr: 5000,
    message: '',
  });

  const loadBookings = async () => {
    try {
      const data = await api.getBookings();
      setBookings(data.bookings || []);
      if (data.summary) setSummary(data.summary);
      setAiBrandCalls(data.aiBrandCalls || []);
      if (data.creator) setCreator(data.creator);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const showToast = (text, undoBookingId = null) => {
    setToast({ text, undoBookingId });
    setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 6000);
  };

  const handleAccept = async (booking) => {
    await api.acceptBooking(booking.id);
    setSelectedBooking(null);
    await loadBookings();
    showToast(`Booking accepted · ${booking.callerName} added to Upcoming`);
  };

  const handleConfirmDecline = async ({ reason, note, sendBookingLink }) => {
    const target = declineTarget;
    if (!target) return;
    await api.declineBooking(target.id, { reason, note, sendBookingLink });
    setDeclineTarget(null);
    setSelectedBooking(null);
    await loadBookings();
    showToast(
      `Request declined · ${target.callerName.split(' ')[0]} is refunded ₹${Number(
        target.priceInr
      ).toLocaleString('en-IN')}`,
      target.id
    );
  };

  const handleUndoDecline = async (bookingId) => {
    await api.undoDeclineBooking(bookingId);
    setToast(null);
    await loadBookings();
  };

  const handleCancelOne = async (bookingId) => {
    await api.cancelBooking(bookingId);
    setOpenMenuId(null);
    await loadBookings();
    showToast('Upcoming call cancelled · Refund initiated');
  };

  const handleCancelAll = async () => {
    await api.cancelAllBookings();
    setShowCancelAllModal(false);
    await loadBookings();
    showToast('All upcoming calls cancelled');
  };

  const handleCopyBookingLink = () => {
    const slug = creator?.bookingSlug || creator?.username || 'aisha';
    navigator.clipboard?.writeText(`https://creator.link/${slug}`).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1800);
  };

  const handleCreateBrandCall = async (e) => {
    e.preventDefault();
    if (!brandForm.callerName.trim()) return;
    await api.createBrandCall(brandForm);
    setBrandForm({
      callerName: '',
      callType: 'Video',
      dateLabel: 'Wed, Oct 14',
      timeRange: '3:00 – 3:30 PM',
      priceInr: 5000,
      message: '',
    });
    setShowBrandModal(false);
    await loadBookings();
    showToast('Brand call scheduled');
  };

  const handleResetDemo = async (mode) => {
    const res = await api.resetDemo(mode);
    setBookings(res.bookings || []);
    if (res.creator) setCreator(res.creator);
    showToast(mode === 'first-time' ? 'Showing first-time creator view' : 'Demo bookings restored');
  };

  const filterMatches = (b) => {
    if (callerFilter === 'fans') return b.callerType === 'fan';
    if (callerFilter === 'brands') return b.callerType === 'brand';
    return true;
  };

  const pendingList = bookings.filter((b) => b.status === 'pending' && filterMatches(b));
  const upcomingList = bookings.filter((b) => b.status === 'upcoming' && filterMatches(b));
  const pastList = bookings.filter((b) => ['past', 'declined', 'cancelled'].includes(b.status));
  const nextCall = upcomingList[0] || bookings.find((b) => b.status === 'upcoming');
  const bookingSlug = creator?.bookingSlug || creator?.username || 'aisha';
  const isFirstTime = creator && creator.hasSetupBookings === false;

  const triggerGlobalCallPopup = (type) => {
    const target = nextCall || {
      callerName: 'Kabir Singh',
      callerInitial: 'K',
      callType: 'Video',
      durationMin: 30,
    };
    setGlobalAlert({ ...target, type });
  };

  return (
    <DashboardShell
      globalAlert={globalAlert}
      onDismissGlobalAlert={() => setGlobalAlert(null)}
      onOpenLobby={(call) => {
        setGlobalAlert(null);
        setActiveLobbyCall(call);
      }}
      onResetDemo={handleResetDemo}
    >
      <div style={{ padding: '28px 34px 64px', maxWidth: 1180 }}>
        {/* Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 16,
            marginBottom: 22,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 700, margin: '0 0 4px', color: '#18171d' }}>
              Bookings
            </h1>
            <p style={{ fontSize: 13.5, color: '#5f5f69', margin: 0 }}>
              {isFirstTime
                ? 'Get booked for 1:1 calls by fans and brands.'
                : 'Manage 1:1 call requests from fans and brands, and your upcoming calls.'}
            </p>
          </div>

          {!isFirstTime && (
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <button
                type="button"
                onClick={() => navigate('/bookings/availability')}
                className="btn-outline"
              >
                <Calendar size={15} />
                <span>Manage availability &amp; Pricing</span>
              </button>
              <button
                type="button"
                onClick={() => setShowBrandModal(true)}
                className="btn-dark"
              >
                <Gem size={15} />
                <span>Schedule a brand call</span>
              </button>
            </div>
          )}
        </div>

        {/* FIRST-TIME ONBOARDING VIEW (Page 39) */}
        {isFirstTime ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div
              style={{
                background: '#141418',
                color: '#ffffff',
                borderRadius: 20,
                padding: '44px 42px',
                display: 'grid',
                gridTemplateColumns: '1.25fr 1fr',
                gap: 32,
                alignItems: 'center',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              {/* Concentric background rings */}
              <div
                style={{
                  position: 'absolute',
                  right: -40,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: 420,
                  height: 420,
                  borderRadius: '50%',
                  border: '1px solid rgba(255,255,255,0.06)',
                  pointerEvents: 'none',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  right: 30,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: 280,
                  height: 280,
                  borderRadius: '50%',
                  border: '1px solid rgba(255,255,255,0.06)',
                  pointerEvents: 'none',
                }}
              />

              <div style={{ position: 'relative', zIndex: 1 }}>
                <div
                  style={{
                    fontSize: 11,
                    letterSpacing: '0.14em',
                    color: '#a09fa8',
                    fontWeight: 600,
                    marginBottom: 14,
                  }}
                >
                  BOOKINGS · 1:1 CALLS
                </div>
                <h2
                  style={{
                    fontSize: 36,
                    lineHeight: 1.15,
                    fontWeight: 700,
                    margin: '0 0 16px',
                  }}
                >
                  Get paid for your time,
                  <br />
                  and let brands come to you
                </h2>
                <p
                  style={{
                    fontSize: 14.5,
                    lineHeight: 1.6,
                    color: '#b4b3bd',
                    maxWidth: 460,
                    margin: '0 0 26px',
                  }}
                >
                  Fans book paid video or voice calls with you. Brands book calls to talk collabs.
                  You set the hours and prices — and approve every request.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/bookings/availability')}
                  style={{
                    background: '#ffffff',
                    color: '#18171d',
                    border: 'none',
                    borderRadius: 10,
                    padding: '12px 22px',
                    fontSize: 14,
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <span>Set up bookings</span>
                  <ArrowUpRight size={15} />
                </button>
                <div style={{ fontSize: 12, color: '#8a8a96', marginTop: 14 }}>
                  Takes about 3 minutes. Nothing goes live until you share your link.
                </div>
              </div>

              {/* Floating Preview Card (Page 39) */}
              <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
                <div
                  style={{
                    background: '#ffffff',
                    color: '#18171d',
                    borderRadius: 14,
                    padding: 18,
                    width: 280,
                    boxShadow: '0 20px 50px rgba(0,0,0,0.35)',
                    transform: 'rotate(-1.5deg)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: '50%',
                          background: '#f2f1f5',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 700,
                          fontSize: 12,
                        }}
                      >
                        P
                      </div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 700 }}>Priya Sharma</div>
                        <div style={{ fontSize: 11, color: '#6c6c77' }}>
                          Video · 30 min · Thu 4:00 PM
                        </div>
                      </div>
                    </div>
                    <strong style={{ fontSize: 13 }}>₹1,500</strong>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <div
                      style={{
                        border: '1px solid #e2e0e6',
                        borderRadius: 8,
                        padding: '7px 0',
                        textAlign: 'center',
                        fontSize: 12,
                        fontWeight: 500,
                      }}
                    >
                      Decline
                    </div>
                    <div
                      style={{
                        background: '#18171d',
                        color: '#ffffff',
                        borderRadius: 8,
                        padding: '7px 0',
                        textAlign: 'center',
                        fontSize: 12,
                        fontWeight: 500,
                      }}
                    >
                      Accept
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    background: '#ffffff',
                    color: '#18171d',
                    borderRadius: 10,
                    padding: '7px 14px',
                    fontSize: 12,
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    boxShadow: '0 8px 20px rgba(0,0,0,0.25)',
                  }}
                >
                  <Gem size={13} />
                  <span>Nike wants a collab call</span>
                </div>
              </div>
            </div>

            {/* 2-Step Checklist Card (Page 39) */}
            <div
              style={{
                border: '1px solid #e2e0e6',
                borderRadius: 16,
                background: '#ffffff',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  padding: '14px 24px',
                  borderBottom: '1px solid #ecebf0',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', color: '#6c6c77' }}>
                  GET STARTED · 2 STEPS + 1 OPTIONAL
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#6c6c77' }}>
                  <span style={{ width: 16, height: 3, borderRadius: 2, background: '#18171d' }} />
                  <span style={{ width: 16, height: 3, borderRadius: 2, background: '#e2e0e6' }} />
                  <span>0 of 2 done</span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
                <div style={{ padding: 24, borderRight: '1px solid #ecebf0' }}>
                  <div
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 6,
                      background: '#f2f1f5',
                      fontSize: 12,
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: 14,
                    }}
                  >
                    1
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>
                    Set your hours &amp; prices
                  </div>
                  <p style={{ fontSize: 13, color: '#5f5f69', lineHeight: 1.5, margin: '0 0 18px' }}>
                    Pick when people can book you and what each call costs — all on one page.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('/bookings/availability')}
                    className="btn-dark"
                  >
                    <Calendar size={14} />
                    <span>Set hours &amp; prices</span>
                  </button>
                </div>

                <div style={{ padding: 24 }}>
                  <div
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 6,
                      background: '#f2f1f5',
                      fontSize: 12,
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: 14,
                    }}
                  >
                    2
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <span style={{ fontSize: 15, fontWeight: 700 }}>Let AI take brand calls</span>
                    <span
                      style={{
                        fontSize: 11,
                        background: '#f2f1f5',
                        color: '#5f5f69',
                        padding: '2px 8px',
                        borderRadius: 999,
                        fontWeight: 500,
                      }}
                    >
                      Optional
                    </span>
                  </div>
                  <p style={{ fontSize: 13, color: '#5f5f69', lineHeight: 1.5, margin: 0 }}>
                    Your AI agent talks in your voice, finds out budget and timeline, and sends
                    you a summary.
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* ACTIVE BOOKINGS DASHBOARD (Pages 44, 45, 46, 48, 50, 57, 58) */
          <>
            {/* Top 4 Metric Cards */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: 14,
                marginBottom: 20,
              }}
            >
              {[
                { label: 'Total live streams', value: '1,000', delta: '+12 from last week' },
                { label: 'Total video calls', value: '1,000', delta: '+12 from last week' },
                { label: 'Total audio calls', value: '1,000', delta: '+12 from last week' },
                { label: 'Total bookings', value: '1,000', delta: '+12 from last week' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  style={{
                    border: '1px solid #e2e0e6',
                    borderRadius: 12,
                    padding: '14px 16px',
                    background: '#ffffff',
                  }}
                >
                  <div style={{ fontSize: 12, color: '#5f5f69', marginBottom: 4 }}>
                    {stat.label}
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: '#18171d', marginBottom: 8 }}>
                    {stat.value}
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 5,
                      fontSize: 12,
                      color: '#339933',
                      fontWeight: 500,
                    }}
                  >
                    <TrendingUp size={13} />
                    <span>{stat.delta}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Filter Bar + State Simulator for Review (Pages 44/45/46/48/53/78/79) */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                marginBottom: 18,
                flexWrap: 'wrap',
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  background: '#f5f6f9',
                  padding: 3,
                  borderRadius: 10,
                  border: '1px solid #e2e0e6',
                }}
              >
                {[
                  { id: 'all', label: 'All' },
                  { id: 'brands', label: 'Brands' },
                  { id: 'fans', label: 'Fans' },
                ].map((tab) => {
                  const active = callerFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setCallerFilter(tab.id)}
                      style={{
                        border: 'none',
                        borderRadius: 8,
                        padding: '6px 14px',
                        fontSize: 13,
                        fontWeight: 600,
                        background: active ? '#18171d' : 'transparent',
                        color: active ? '#ffffff' : '#5f5f69',
                      }}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                {/* Subtle Call Urgency / Notification Preview Controls */}
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    background: '#f8f8fa',
                    border: '1px solid #e2e0e6',
                    borderRadius: 8,
                    padding: '3px 6px',
                    fontSize: 11.5,
                    color: '#6c6c77',
                  }}
                >
                  <span>Call state:</span>
                  {[
                    { id: 'scheduled', label: '2h 15m' },
                    { id: 'soon', label: '8 min' },
                    { id: 'live', label: 'Live now' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setNextCallMode(m.id)}
                      style={{
                        border: 'none',
                        borderRadius: 6,
                        padding: '3px 8px',
                        fontSize: 11.5,
                        fontWeight: 600,
                        background: nextCallMode === m.id ? '#18171d' : 'transparent',
                        color: nextCallMode === m.id ? '#ffffff' : '#5f5f69',
                      }}
                    >
                      {m.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      triggerGlobalCallPopup(nextCallMode === 'live' ? 'live' : 'soon')
                    }
                    title="Preview global notification modal (Pages 78–79)"
                    style={{
                      border: '1px solid #e2e0e6',
                      background: '#ffffff',
                      borderRadius: 6,
                      padding: '3px 8px',
                      fontSize: 11.5,
                      fontWeight: 600,
                      color: '#18171d',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      marginLeft: 2,
                    }}
                  >
                    <Bell size={11} />
                    <span>Popup</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShowPastCalls((v) => !v)}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: 13,
                    fontWeight: 600,
                    color: '#353241',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <span>{showPastCalls ? 'Back to active calls' : 'Past calls'}</span>
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>

            {loading ? (
              <div style={{ padding: 48, textAlign: 'center', color: '#6c6c77' }}>
                Loading bookings...
              </div>
            ) : showPastCalls ? (
              /* Past Calls / Booking History (Page 53 UX Note) */
              <div
                style={{
                  border: '1px solid #e2e0e6',
                  borderRadius: 14,
                  padding: 20,
                  background: '#ffffff',
                }}
              >
                <h2 style={{ fontSize: 16, fontWeight: 700, margin: '0 0 14px' }}>
                  Booking History ({pastList.length})
                </h2>
                {pastList.length === 0 ? (
                  <p style={{ color: '#6c6c77', fontSize: 13.5 }}>No past or declined calls yet.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {pastList.map((b) => (
                      <div
                        key={b.id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '12px 14px',
                          borderRadius: 10,
                          border: '1px solid #ecebf0',
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 14 }}>
                            {b.callerName}{' '}
                            <span style={{ fontWeight: 400, color: '#6c6c77', fontSize: 12.5 }}>
                              · {b.callType} · {b.durationMin} min · {b.dateLabel} ({b.timeRange})
                            </span>
                          </div>
                          {b.declineReason && (
                            <div style={{ fontSize: 12, color: '#6c6c77', marginTop: 3 }}>
                              Reason: {b.declineReason}
                            </div>
                          )}
                        </div>
                        <span
                          style={{
                            fontSize: 12,
                            fontWeight: 600,
                            textTransform: 'capitalize',
                            padding: '4px 10px',
                            borderRadius: 999,
                            background:
                              b.status === 'past'
                                ? '#eaf7ef'
                                : '#fef2f2',
                            color: b.status === 'past' ? '#208e4d' : '#d9383e',
                          }}
                        >
                          {b.status === 'past' ? 'Completed' : b.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              /* Main 2-Column Bookings Workspace */
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1.7fr 1fr',
                  gap: 24,
                  alignItems: 'start',
                }}
              >
                {/* LEFT COLUMN: NEEDS YOUR RESPONSE + UPCOMING */}
                <div>
                  {/* NEEDS YOUR RESPONSE */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 12,
                      gap: 12,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span
                        style={{
                          fontSize: 11.5,
                          fontWeight: 700,
                          letterSpacing: '0.07em',
                          color: '#5f5f69',
                        }}
                      >
                        NEEDS YOUR RESPONSE
                      </span>
                      <span
                        style={{
                          fontSize: 11.5,
                          fontWeight: 700,
                          background: '#f2f1f5',
                          color: '#18171d',
                          borderRadius: 999,
                          padding: '2px 8px',
                        }}
                      >
                        {pendingList.length}
                      </span>
                    </div>
                    <span style={{ fontSize: 12, color: '#8a8a96' }}>
                      Unanswered requests expire after 48h, or 2h before the call
                    </span>
                  </div>

                  {pendingList.length === 0 ? (
                    <div
                      style={{
                        border: '1px solid #e2e0e6',
                        borderRadius: 14,
                        padding: 28,
                        textAlign: 'center',
                        color: '#6c6c77',
                        fontSize: 13.5,
                        marginBottom: 24,
                      }}
                    >
                      All caught up — no pending requests right now.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 28 }}>
                      {pendingList.map((b) => (
                        <div
                          key={b.id}
                          style={{
                            border: '1px solid #e2e0e6',
                            borderRadius: 14,
                            padding: 18,
                            background: '#ffffff',
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'flex-start',
                              gap: 12,
                              marginBottom: 12,
                            }}
                          >
                            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                              <div
                                style={{
                                  width: 40,
                                  height: 40,
                                  borderRadius: '50%',
                                  background: '#f2f1f5',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontWeight: 700,
                                  color: '#353241',
                                }}
                              >
                                {b.callerInitial}
                              </div>
                              <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                                  <strong style={{ fontSize: 14.5, color: '#18171d' }}>
                                    {b.callerName}
                                  </strong>
                                  <span
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: 4,
                                      fontSize: 12,
                                      color: '#5f5f69',
                                    }}
                                  >
                                    {b.callType === 'Video' ? (
                                      <Video size={13} />
                                    ) : (
                                      <Phone size={13} />
                                    )}
                                    <span>
                                      {b.callType} · {b.durationMin} min
                                    </span>
                                  </span>
                                </div>
                                <div style={{ fontSize: 12.5, color: '#6c6c77', marginTop: 2 }}>
                                  {b.callerHandle} · {b.bookingHistoryTag}
                                </div>
                              </div>
                            </div>

                            <div style={{ textAlign: 'right' }}>
                              <div style={{ fontSize: 15, fontWeight: 700, color: '#18171d' }}>
                                ₹{Number(b.priceInr).toLocaleString('en-IN')}
                              </div>
                              {b.respondInLabel && (
                                <div
                                  style={{
                                    marginTop: 4,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 4,
                                    background: '#fff4e5',
                                    color: '#b06810',
                                    fontSize: 11.5,
                                    fontWeight: 600,
                                    padding: '3px 8px',
                                    borderRadius: 6,
                                  }}
                                >
                                  <Clock size={11} />
                                  <span>{b.respondInLabel}</span>
                                </div>
                              )}
                            </div>
                          </div>

                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 7,
                              fontSize: 13,
                              fontWeight: 600,
                              color: '#353241',
                              marginBottom: 8,
                            }}
                          >
                            <Calendar size={14} color="#6c6c77" />
                            <span>
                              {b.dateLabel} · {b.timeRange}
                            </span>
                          </div>

                          {b.conflictNotice && (
                            <div
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 6,
                                fontSize: 12,
                                color: '#6c6c77',
                                marginBottom: 8,
                              }}
                            >
                              <Clock size={12} />
                              <span>{b.conflictNotice}</span>
                            </div>
                          )}

                          {b.message && (
                            <div style={{ fontSize: 13, color: '#5f5f69', marginBottom: 14 }}>
                              “{b.message}”
                            </div>
                          )}

                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              paddingTop: 4,
                            }}
                          >
                            <button
                              type="button"
                              onClick={() => setSelectedBooking(b)}
                              style={{
                                background: 'none',
                                border: 'none',
                                padding: 0,
                                fontSize: 13,
                                fontWeight: 600,
                                color: '#353241',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 3,
                              }}
                            >
                              <span>View details</span>
                              <ChevronRight size={14} />
                            </button>

                            <div style={{ display: 'flex', gap: 8 }}>
                              <button
                                type="button"
                                onClick={() => setDeclineTarget(b)}
                                className="btn-outline"
                                style={{ padding: '7px 14px', fontSize: 13 }}
                              >
                                Decline
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAccept(b)}
                                className="btn-dark"
                                style={{ padding: '7px 16px', fontSize: 13 }}
                              >
                                Accept
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* UPCOMING */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                    <span
                      style={{
                        fontSize: 11.5,
                        fontWeight: 700,
                        letterSpacing: '0.07em',
                        color: '#5f5f69',
                      }}
                    >
                      UPCOMING
                    </span>
                    <span
                      style={{
                        fontSize: 11.5,
                        fontWeight: 700,
                        background: '#f2f1f5',
                        color: '#18171d',
                        borderRadius: 999,
                        padding: '2px 8px',
                      }}
                    >
                      {upcomingList.length}
                    </span>
                  </div>

                  {upcomingList.length === 0 ? (
                    <div
                      style={{
                        border: '1px solid #e2e0e6',
                        borderRadius: 14,
                        padding: 28,
                        textAlign: 'center',
                        color: '#6c6c77',
                        fontSize: 13.5,
                      }}
                    >
                      No upcoming calls scheduled.
                    </div>
                  ) : (
                    <>
                      <div
                        style={{
                          border: '1px solid #e2e0e6',
                          borderRadius: 14,
                          background: '#ffffff',
                          overflow: 'visible',
                        }}
                      >
                        {upcomingList.map((b, idx) => {
                          const isFirstToday = idx === 0 && b.dateBadgeTop === 'TODAY';
                          const statusBadge = isFirstToday
                            ? nextCallMode
                            : 'scheduled';

                          return (
                            <div
                              key={b.id}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                padding: '14px 18px',
                                borderBottom:
                                  idx < upcomingList.length - 1 ? '1px solid #ecebf0' : 'none',
                                gap: 12,
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                                {/* Date Badge */}
                                <div
                                  style={{
                                    width: 48,
                                    height: 48,
                                    borderRadius: 10,
                                    background: isFirstToday ? '#18171d' : '#f5f6f9',
                                    color: isFirstToday ? '#ffffff' : '#18171d',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                  }}
                                >
                                  <span style={{ fontSize: 9.5, fontWeight: 700, opacity: 0.78 }}>
                                    {b.dateBadgeTop}
                                  </span>
                                  <span style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.1 }}>
                                    {b.dateBadgeDay}
                                  </span>
                                </div>

                                {/* Avatar */}
                                <div
                                  style={{
                                    width: 34,
                                    height: 34,
                                    borderRadius: '50%',
                                    background: '#f2f1f5',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontWeight: 700,
                                    fontSize: 13,
                                    color: '#353241',
                                    flexShrink: 0,
                                  }}
                                >
                                  {b.callerInitial}
                                </div>

                                <div>
                                  <div style={{ fontSize: 14, fontWeight: 700, color: '#18171d' }}>
                                    {b.callerName}
                                  </div>
                                  <div
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: 5,
                                      fontSize: 12.5,
                                      color: '#6c6c77',
                                      marginTop: 2,
                                    }}
                                  >
                                    {b.callType === 'Video' ? (
                                      <Video size={12} />
                                    ) : (
                                      <Phone size={12} />
                                    )}
                                    <span>
                                      {b.timeRange} · {b.callType} · {b.durationMin} min · ₹
                                      {Number(b.priceInr).toLocaleString('en-IN')}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <div style={{ display: 'flex', alignItems: 'center', gap: 10, position: 'relative' }}>
                                {isFirstToday ? (
                                  statusBadge === 'soon' ? (
                                    <>
                                      <span
                                        style={{
                                          background: '#eaf7ef',
                                          color: '#208e4d',
                                          fontSize: 12,
                                          fontWeight: 600,
                                          padding: '5px 10px',
                                          borderRadius: 999,
                                          display: 'inline-flex',
                                          alignItems: 'center',
                                          gap: 5,
                                        }}
                                      >
                                        <Clock size={12} />
                                        Starts in 8 min
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => setActiveLobbyCall({ ...b, type: 'soon' })}
                                        className="btn-dark"
                                        style={{ padding: '7px 14px', fontSize: 13 }}
                                      >
                                        <Video size={14} />
                                        <span>Join</span>
                                      </button>
                                    </>
                                  ) : statusBadge === 'live' ? (
                                    <>
                                      <span
                                        style={{
                                          background: '#fef2f2',
                                          color: '#d9423e',
                                          fontSize: 12,
                                          fontWeight: 600,
                                          padding: '5px 10px',
                                          borderRadius: 999,
                                          display: 'inline-flex',
                                          alignItems: 'center',
                                          gap: 5,
                                        }}
                                      >
                                        ● Live
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => setActiveLobbyCall({ ...b, type: 'live' })}
                                        style={{
                                          background: '#d9423e',
                                          color: '#ffffff',
                                          border: 'none',
                                          borderRadius: 9,
                                          padding: '7px 14px',
                                          fontSize: 13,
                                          fontWeight: 600,
                                          display: 'inline-flex',
                                          alignItems: 'center',
                                          gap: 6,
                                        }}
                                      >
                                        <Video size={14} />
                                        <span>Join now</span>
                                      </button>
                                    </>
                                  ) : (
                                    <span
                                      style={{
                                        fontSize: 12,
                                        color: '#6c6c77',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: 4,
                                      }}
                                    >
                                      <Clock size={12} />
                                      <span>{b.startsInLabel || 'Starts in 2h 15m'}</span>
                                    </span>
                                  )
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setSelectedBooking(b)}
                                    className="btn-outline"
                                    style={{ padding: '6px 14px', fontSize: 13 }}
                                  >
                                    Details
                                  </button>
                                )}

                                <button
                                  type="button"
                                  onClick={() =>
                                    setOpenMenuId(openMenuId === b.id ? null : b.id)
                                  }
                                  style={{
                                    background: 'none',
                                    border: 'none',
                                    padding: 4,
                                    color: '#6c6c77',
                                  }}
                                >
                                  <MoreHorizontal size={16} />
                                </button>

                                {openMenuId === b.id && (
                                  <div
                                    style={{
                                      position: 'absolute',
                                      top: '100%',
                                      right: 0,
                                      background: '#ffffff',
                                      border: '1px solid #e2e0e6',
                                      borderRadius: 10,
                                      boxShadow: '0 10px 26px rgba(24,23,29,0.12)',
                                      padding: 4,
                                      width: 150,
                                      zIndex: 30,
                                    }}
                                  >
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setOpenMenuId(null);
                                        setSelectedBooking(b);
                                      }}
                                      style={{
                                        width: '100%',
                                        textAlign: 'left',
                                        padding: '7px 10px',
                                        border: 'none',
                                        background: 'none',
                                        fontSize: 12.5,
                                        borderRadius: 6,
                                      }}
                                    >
                                      View details
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleCancelOne(b.id)}
                                      style={{
                                        width: '100%',
                                        textAlign: 'left',
                                        padding: '7px 10px',
                                        border: 'none',
                                        background: 'none',
                                        fontSize: 12.5,
                                        color: '#d9383e',
                                        borderRadius: 6,
                                      }}
                                    >
                                      Cancel call
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Cancel all upcoming calls (Page 58) */}
                      <div style={{ display: 'flex', justifyContent: 'center', marginTop: 22 }}>
                        <button
                          type="button"
                          onClick={() => setShowCancelAllModal(true)}
                          className="btn-danger"
                          style={{ padding: '10px 20px', fontSize: 13.5 }}
                        >
                          Cancel all upcoming calls
                        </button>
                      </div>
                    </>
                  )}
                </div>

                {/* RIGHT COLUMN */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {/* 2 Mini Summary Cards + Earned Card (Pages 48 / 57) */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div
                      style={{
                        border: '1px solid #e2e0e6',
                        borderRadius: 12,
                        padding: 14,
                        background: '#ffffff',
                      }}
                    >
                      <div style={{ fontSize: 12, color: '#5f5f69', marginBottom: 8 }}>
                        Needs your response
                      </div>
                      <div style={{ fontSize: 24, fontWeight: 700, color: '#18171d', marginBottom: 4 }}>
                        {String(summary.needsResponseCount).padStart(2, '0')}
                      </div>
                      <div style={{ fontSize: 11.5, color: '#8a8a96' }}>
                        {summary.pendingFans} from fans · {summary.pendingBrands} from brands
                      </div>
                    </div>

                    <div
                      style={{
                        border: '1px solid #e2e0e6',
                        borderRadius: 12,
                        padding: 14,
                        background: '#ffffff',
                      }}
                    >
                      <div style={{ fontSize: 12, color: '#5f5f69', marginBottom: 8 }}>
                        Upcoming this week
                      </div>
                      <div style={{ fontSize: 24, fontWeight: 700, color: '#18171d', marginBottom: 4 }}>
                        {String(summary.upcomingThisWeek).padStart(2, '0')}
                      </div>
                      <div style={{ fontSize: 11.5, color: '#8a8a96' }}>
                        {summary.nextCallSummary}
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      border: '1px solid #e2e0e6',
                      borderRadius: 12,
                      padding: '14px 16px',
                      background: '#ffffff',
                    }}
                  >
                    <div style={{ fontSize: 12, color: '#5f5f69', marginBottom: 4 }}>
                      Earned from calls · Oct
                    </div>
                    <div style={{ fontSize: 24, fontWeight: 700, color: '#18171d', marginBottom: 4 }}>
                      ₹{Number(summary.earnedOctInr).toLocaleString('en-IN')}
                    </div>
                    <div style={{ fontSize: 12, color: '#8a8a96' }}>
                      {summary.earnedDeltaLabel}
                    </div>
                  </div>

                  {/* Dark Next Call Card (Pages 44, 45, 46) */}
                  {nextCall && (
                    <div
                      style={{
                        background: '#18171d',
                        color: '#ffffff',
                        borderRadius: 14,
                        padding: 18,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: 14,
                        }}
                      >
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 600,
                            padding: '3px 9px',
                            borderRadius: 999,
                            background:
                              nextCallMode === 'live' ? '#3d1c1e' : '#2b2934',
                            color: nextCallMode === 'live' ? '#ff7c77' : '#d2d0dc',
                          }}
                        >
                          {nextCallMode === 'live' ? 'Live now' : 'Next call'}
                        </span>
                        <span style={{ fontSize: 12, color: '#a09fa8' }}>
                          {nextCallMode === 'live'
                            ? 'Started 2 min ago'
                            : nextCallMode === 'soon'
                            ? 'in 8 min'
                            : 'in 2h 15m'}
                        </span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                        <div
                          style={{
                            width: 40,
                            height: 40,
                            borderRadius: '50%',
                            background: '#2b2934',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 700,
                            fontSize: 14,
                          }}
                        >
                          {nextCall.callerInitial}
                        </div>
                        <div>
                          <div style={{ fontSize: 15, fontWeight: 700 }}>
                            {nextCall.callerName}
                          </div>
                          <div style={{ fontSize: 12.5, color: '#a09fa8', marginTop: 2 }}>
                            {nextCall.dateLabel} · {nextCall.timeRange.split('–')[0].trim()} ·{' '}
                            {nextCall.callType} · {nextCall.durationMin} min
                          </div>
                        </div>
                      </div>

                      {nextCallMode === 'soon' ? (
                        <button
                          type="button"
                          onClick={() => setActiveLobbyCall({ ...nextCall, type: 'soon' })}
                          style={{
                            width: '100%',
                            height: 40,
                            borderRadius: 10,
                            border: 'none',
                            background: '#ffffff',
                            color: '#18171d',
                            fontWeight: 600,
                            fontSize: 13.5,
                          }}
                        >
                          Join call
                        </button>
                      ) : nextCallMode === 'live' ? (
                        <button
                          type="button"
                          onClick={() => setActiveLobbyCall({ ...nextCall, type: 'live' })}
                          style={{
                            width: '100%',
                            height: 40,
                            borderRadius: 10,
                            border: 'none',
                            background: '#d9423e',
                            color: '#ffffff',
                            fontWeight: 600,
                            fontSize: 13.5,
                          }}
                        >
                          Join now
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled
                          style={{
                            width: '100%',
                            height: 40,
                            borderRadius: 10,
                            border: '1px solid #353241',
                            background: '#2b2934',
                            color: '#b4b3bd',
                            fontWeight: 600,
                            fontSize: 13,
                            cursor: 'default',
                          }}
                        >
                          Opens at 3:50 PM
                        </button>
                      )}

                      <div style={{ fontSize: 12, color: '#8a8a96', marginTop: 10 }}>
                        {nextCallMode === 'live'
                          ? `${nextCall.callerName.split(' ')[0]} is waiting for you.`
                          : nextCallMode === 'soon'
                          ? `Check your camera and mic in the lobby before ${nextCall.callerName.split(' ')[0]} joins.`
                          : 'You can join 10 minutes before the call.'}
                      </div>
                    </div>
                  )}

                  {/* AI Agent Brand Summary Card */}
                  <div
                    style={{
                      border: '1px solid #e2e0e6',
                      borderRadius: 14,
                      padding: '14px 16px',
                      background: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Sparkles size={16} color="#5f5f69" style={{ flexShrink: 0 }} />
                      <span style={{ fontSize: 13, color: '#353241', lineHeight: 1.4 }}>
                        Your AI agent spoke with 2 brands — <strong>Zomato</strong> and{' '}
                        <strong>Lenskart</strong>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAiModal(true)}
                      style={{
                        background: 'none',
                        border: 'none',
                        fontSize: 12.5,
                        fontWeight: 600,
                        color: '#18171d',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 2,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <span>View all</span>
                      <ChevronRight size={13} />
                    </button>
                  </div>

                  {/* Your booking link Card (Pages 48 / 50) */}
                  <div
                    style={{
                      border: '1px solid #e2e0e6',
                      borderRadius: 14,
                      padding: 16,
                      background: '#ffffff',
                    }}
                  >
                    <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 6 }}>
                      Your booking link
                    </div>
                    <p style={{ fontSize: 12.5, color: '#5f5f69', lineHeight: 1.5, margin: '0 0 12px' }}>
                      One link for everyone — bio, stories, emails, media kit. Fans and brands book
                      from the same hours and tell us who they are when booking.
                    </p>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        background: '#f5f6f9',
                        border: '1px solid #e2e0e6',
                        borderRadius: 10,
                        padding: '8px 10px',
                        marginBottom: 10,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 13, fontWeight: 600 }}>
                        <Link2 size={14} color="#5f5f69" />
                        <span>creator.link/{bookingSlug}</span>
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyBookingLink}
                        className="btn-outline"
                        style={{ padding: '5px 11px', fontSize: 12 }}
                      >
                        {copiedLink ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(`/creator/${bookingSlug}`)}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        fontSize: 12.5,
                        fontWeight: 600,
                        color: '#353241',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                      }}
                    >
                      <ExternalLink size={13} />
                      <span>Preview booking page</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Bottom Floating Green Toast (Page 57) */}
      {toast && (
        <div
          style={{
            position: 'fixed',
            bottom: 24,
            left: '50%',
            transform: 'translateX(-50%)',
            background: '#208e4d',
            color: '#ffffff',
            borderRadius: 12,
            padding: '11px 18px',
            boxShadow: '0 12px 30px rgba(24,23,29,0.2)',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            fontSize: 13.5,
            fontWeight: 500,
            zIndex: 980,
          }}
        >
          <Check size={16} />
          <span>{toast.text}</span>
          {toast.undoBookingId && (
            <button
              type="button"
              onClick={() => handleUndoDecline(toast.undoBookingId)}
              style={{
                background: 'rgba(255,255,255,0.18)',
                border: 'none',
                borderRadius: 6,
                color: '#ffffff',
                padding: '4px 10px',
                fontSize: 12.5,
                fontWeight: 600,
              }}
            >
              Undo
            </button>
          )}
        </div>
      )}

      {/* Side Drawer & Modals */}
      <RequestDetailDrawer
        booking={selectedBooking}
        onClose={() => setSelectedBooking(null)}
        onAccept={handleAccept}
        onDecline={(b) => setDeclineTarget(b)}
      />

      <DeclineRequestModal
        booking={declineTarget}
        onCancel={() => setDeclineTarget(null)}
        onConfirm={handleConfirmDecline}
      />

      {showCancelAllModal && (
        <CancelAllModal
          count={upcomingList.length}
          onCancel={() => setShowCancelAllModal(false)}
          onConfirm={handleCancelAll}
        />
      )}

      {showAiModal && (
        <AiBrandCallsModal items={aiBrandCalls} onClose={() => setShowAiModal(false)} />
      )}

      {activeLobbyCall && (
        <CallLobbyModal call={activeLobbyCall} onClose={() => setActiveLobbyCall(null)} />
      )}

      {/* Schedule Brand Call Quick Modal */}
      {showBrandModal && (
        <div className="modal-backdrop">
          <form
            onSubmit={handleCreateBrandCall}
            className="modal-card"
            style={{ width: 440, padding: 24 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Schedule a brand call</h2>
              <button
                type="button"
                onClick={() => setShowBrandModal(false)}
                style={{ background: 'none', border: 'none', color: '#5f5f69' }}
              >
                <X size={18} />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label style={{ fontSize: 12.5, fontWeight: 600, display: 'block', marginBottom: 5 }}>
                  Brand name
                </label>
                <input
                  required
                  value={brandForm.callerName}
                  onChange={(e) => setBrandForm({ ...brandForm, callerName: e.target.value })}
                  placeholder="e.g. Nykaa"
                  style={{ width: '100%', height: 40, borderRadius: 9, border: '1px solid #e2e0e6', padding: '0 12px' }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label style={{ fontSize: 12.5, fontWeight: 600, display: 'block', marginBottom: 5 }}>
                    Date
                  </label>
                  <input
                    value={brandForm.dateLabel}
                    onChange={(e) => setBrandForm({ ...brandForm, dateLabel: e.target.value })}
                    style={{ width: '100%', height: 40, borderRadius: 9, border: '1px solid #e2e0e6', padding: '0 12px' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12.5, fontWeight: 600, display: 'block', marginBottom: 5 }}>
                    Time slot
                  </label>
                  <input
                    value={brandForm.timeRange}
                    onChange={(e) => setBrandForm({ ...brandForm, timeRange: e.target.value })}
                    style={{ width: '100%', height: 40, borderRadius: 9, border: '1px solid #e2e0e6', padding: '0 12px' }}
                  />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label style={{ fontSize: 12.5, fontWeight: 600, display: 'block', marginBottom: 5 }}>
                    Call type
                  </label>
                  <select
                    value={brandForm.callType}
                    onChange={(e) => setBrandForm({ ...brandForm, callType: e.target.value })}
                    style={{ width: '100%', height: 40, borderRadius: 9, border: '1px solid #e2e0e6', padding: '0 10px' }}
                  >
                    <option value="Video">Video</option>
                    <option value="Voice">Voice</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 12.5, fontWeight: 600, display: 'block', marginBottom: 5 }}>
                    Fee (₹)
                  </label>
                  <input
                    type="number"
                    value={brandForm.priceInr}
                    onChange={(e) => setBrandForm({ ...brandForm, priceInr: e.target.value })}
                    style={{ width: '100%', height: 40, borderRadius: 9, border: '1px solid #e2e0e6', padding: '0 12px' }}
                  />
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
              <button type="button" onClick={() => setShowBrandModal(false)} className="btn-outline">
                Cancel
              </button>
              <button type="submit" className="btn-dark">
                Schedule call
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardShell>
  );
}
