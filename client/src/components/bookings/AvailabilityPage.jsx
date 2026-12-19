import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Calendar as CalendarIcon,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  DollarSign,
  Globe,
  Link2,
  Plus,
  Shield,
  X,
} from 'lucide-react';
import DashboardShell from '../layout/DashboardShell';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const TIME_OPTIONS = [
  '8:00 AM', '8:30 AM', '9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM',
  '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM',
  '2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM', '4:00 PM', '4:30 PM',
  '5:00 PM', '5:30 PM', '6:00 PM', '6:30 PM', '7:00 PM', '7:30 PM',
  '8:00 PM', '8:30 PM', '9:00 PM', '9:30 PM', '10:00 PM',
];

function timeToMinutes(label) {
  const m = String(label || '').match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!m) return 0;
  let h = parseInt(m[1], 10);
  const min = parseInt(m[2], 10);
  const mer = m[3].toUpperCase();
  if (mer === 'PM' && h !== 12) h += 12;
  if (mer === 'AM' && h === 12) h = 0;
  return h * 60 + min;
}

function isTimeInUse(timeLabel, slots) {
  const t = timeToMinutes(timeLabel);
  return slots.some((s) => t >= timeToMinutes(s.start) && t <= timeToMinutes(s.end));
}

function slotsEqual(a = [], b = []) {
  if (a.length !== b.length) return false;
  return a.every((s, idx) => s.start === b[idx].start && s.end === b[idx].end);
}

const DEFAULT_HOURS = [
  { day: 'Monday', enabled: true, slots: [{ start: '10:00 AM', end: '1:00 PM' }, { start: '3:00 PM', end: '6:00 PM' }] },
  { day: 'Tuesday', enabled: true, slots: [{ start: '10:00 AM', end: '1:00 PM' }, { start: '2:00 PM', end: '6:00 PM' }] },
  { day: 'Wednesday', enabled: true, slots: [{ start: '10:00 AM', end: '6:00 PM' }] },
  { day: 'Thursday', enabled: true, slots: [{ start: '11:00 AM', end: '1:00 PM' }, { start: '2:00 PM', end: '6:00 PM' }] },
  { day: 'Friday', enabled: true, slots: [{ start: '10:00 AM', end: '4:00 PM' }] },
  { day: 'Saturday', enabled: true, slots: [{ start: '11:00 AM', end: '2:00 PM' }] },
  { day: 'Sunday', enabled: false, slots: [] },
];

export default function AvailabilityPage() {
  const navigate = useNavigate();
  const { creator, setCreator } = useAuth();

  const [activeTab, setActiveTab] = useState('availability'); // 'availability' | 'pricing'
  const [timezone, setTimezone] = useState('Asia/Kolkata (IST)');
  const [weeklyHours, setWeeklyHours] = useState(DEFAULT_HOURS);
  const [unavailableDays, setUnavailableDays] = useState([]);
  const [bookingRules, setBookingRules] = useState({
    breakMinutes: '15 min',
    noticeHours: '24 hours',
    bookAheadDays: '30 days ahead',
  });
  const [pricing, setPricing] = useState({
    video30Enabled: true,
    video30Price: 1500,
    voice15Enabled: true,
    voice15Price: 800,
    brandCallEnabled: true,
    brandCallPrice: 5000,
    aiAgentBrandCalls: true,
  });

  const [bookings, setBookings] = useState([]);
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');
  const [copied, setCopied] = useState(false);

  // Add Slot inline state (Page 70)
  const [addingDay, setAddingDay] = useState(null);
  const [newSlotStart, setNewSlotStart] = useState('7:00 PM');
  const [newSlotEnd, setNewSlotEnd] = useState('9:00 PM');
  const [openTimeDropdown, setOpenTimeDropdown] = useState(null); // 'start' | 'end' | null

  // Copy Hours popover state (Pages 71, 72)
  const [copyFromDay, setCopyFromDay] = useState(null);
  const [copyTargets, setCopyTargets] = useState([]);

  // Add Unavailable Days modal state (Page 86)
  const [showUnavailModal, setShowUnavailModal] = useState(false);
  const [rangeStartDay, setRangeStartDay] = useState(20);
  const [rangeEndDay, setRangeEndDay] = useState(22);
  const [unavailNote, setUnavailNote] = useState('Goa shoot');

  // Unsaved Changes Modals (Pages 74, 77)
  const [pendingTabSwitch, setPendingTabSwitch] = useState(false);
  const [pendingLeavePath, setPendingLeavePath] = useState(null);

  useEffect(() => {
    api
      .getBookings()
      .then((res) => {
        setBookings(res.bookings || []);
        const c = res.creator || creator;
        if (c) {
          setCreator(c);
          setTimezone(c.timezone || 'Asia/Kolkata (IST)');
          if (c.weeklyHours?.length) setWeeklyHours(c.weeklyHours);
          if (c.unavailableDays) setUnavailableDays(c.unavailableDays);
          if (c.bookingRules) setBookingRules(c.bookingRules);
          if (c.pricing) setPricing(c.pricing);
        }
      })
      .catch(() => {});
  }, []);

  const showToastMsg = (msg) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? '' : curr)), 4000);
  };

  const handleSaveAvailability = async () => {
    setSaving(true);
    try {
      const res = await api.saveAvailability({
        timezone,
        weeklyHours,
        unavailableDays,
        bookingRules,
        hasSetupBookings: true,
      });
      setCreator(res.creator);
      setIsDirty(false);
      showToastMsg('Availability saved · Your booked calls stay as they are');
      return true;
    } catch {
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleSavePricing = async () => {
    setSaving(true);
    try {
      const res = await api.savePricing(pricing);
      setCreator(res.creator);
      setIsDirty(false);
      showToastMsg('Pricing saved');
    } finally {
      setSaving(false);
    }
  };

  const toggleDayEnabled = (dayName) => {
    setWeeklyHours((prev) =>
      prev.map((d) =>
        d.day === dayName
          ? {
              ...d,
              enabled: !d.enabled,
              slots: !d.enabled && d.slots.length === 0 ? [{ start: '10:00 AM', end: '1:00 PM' }] : d.slots,
            }
          : d
      )
    );
    setIsDirty(true);
  };

  const removeSlot = (dayName, idx) => {
    setWeeklyHours((prev) =>
      prev.map((d) => (d.day === dayName ? { ...d, slots: d.slots.filter((_, i) => i !== idx) } : d))
    );
    setIsDirty(true);
  };

  const openAddSlot = (dayObj) => {
    setAddingDay(dayObj.day);
    setCopyFromDay(null);
    // pick first non-in-use time or 7:00 PM - 9:00 PM
    const firstFree = TIME_OPTIONS.find((t) => !isTimeInUse(t, dayObj.slots)) || '7:00 PM';
    setNewSlotStart(firstFree);
    const idx = TIME_OPTIONS.indexOf(firstFree);
    setNewSlotEnd(TIME_OPTIONS[Math.min(idx + 4, TIME_OPTIONS.length - 1)] || '9:00 PM');
    setOpenTimeDropdown('start');
  };

  const confirmAddSlot = (dayName) => {
    setWeeklyHours((prev) =>
      prev.map((d) =>
        d.day === dayName
          ? { ...d, enabled: true, slots: [...d.slots, { start: newSlotStart, end: newSlotEnd }] }
          : d
      )
    );
    setAddingDay(null);
    setOpenTimeDropdown(null);
    setIsDirty(true);
  };

  const openCopyPopover = (dayObj) => {
    setAddingDay(null);
    setOpenTimeDropdown(null);
    if (copyFromDay === dayObj.day) {
      setCopyFromDay(null);
      return;
    }
    setCopyFromDay(dayObj.day);
    const defaultTargets = weeklyHours
      .filter((d) => d.day !== dayObj.day && d.enabled && !slotsEqual(d.slots, dayObj.slots))
      .map((d) => d.day);
    setCopyTargets(defaultTargets);
  };

  const applyCopyHours = () => {
    const source = weeklyHours.find((d) => d.day === copyFromDay);
    if (!source) return;
    setWeeklyHours((prev) =>
      prev.map((d) =>
        copyTargets.includes(d.day)
          ? {
              ...d,
              enabled: source.enabled,
              slots: source.slots.map((s) => ({ ...s })),
            }
          : d
      )
    );
    setCopyFromDay(null);
    setCopyTargets([]);
    setIsDirty(true);
  };

  // Calendar conflicts for October 2026 modal (Page 86)
  const existingBlockedDays = useMemo(() => {
    const set = new Set();
    unavailableDays.forEach((u) => {
      const s = parseInt((u.startDate || '').split('-')[2] || '0', 10);
      const e = parseInt((u.endDate || '').split('-')[2] || '0', 10);
      if (u.startDate?.startsWith('2026-10') && s && e) {
        for (let d = s; d <= e; d++) set.add(d);
      }
    });
    return set;
  }, [unavailableDays]);

  const conflictingUpcomingBookings = useMemo(() => {
    if (!rangeStartDay) return [];
    const s = Math.min(rangeStartDay, rangeEndDay || rangeStartDay);
    const e = Math.max(rangeStartDay, rangeEndDay || rangeStartDay);
    return bookings.filter((b) => {
      if (b.status !== 'upcoming') return false;
      const dayNum = parseInt((b.isoDate || '').split('-')[2] || '0', 10);
      return b.isoDate?.startsWith('2026-10') && dayNum >= s && dayNum <= e;
    });
  }, [bookings, rangeStartDay, rangeEndDay]);

  const handleDayCellClick = (dayNum) => {
    if (existingBlockedDays.has(dayNum)) return;
    if (!rangeStartDay || (rangeStartDay && rangeEndDay !== null && rangeEndDay !== rangeStartDay)) {
      setRangeStartDay(dayNum);
      setRangeEndDay(dayNum);
    } else if (dayNum >= rangeStartDay) {
      setRangeEndDay(dayNum);
    } else {
      setRangeStartDay(dayNum);
      setRangeEndDay(dayNum);
    }
  };

  const confirmAddUnavailable = () => {
    if (!rangeStartDay) return;
    const s = Math.min(rangeStartDay, rangeEndDay || rangeStartDay);
    const e = Math.max(rangeStartDay, rangeEndDay || rangeStartDay);
    const entry = {
      id: `unavail_${Date.now()}`,
      monthLabel: 'OCT',
      dayRangeLabel: s === e ? `${s}` : `${s}–${e}`,
      startDate: `2026-10-${String(s).padStart(2, '0')}`,
      endDate: `2026-10-${String(e).padStart(2, '0')}`,
      note: unavailNote.trim() || 'Unavailable',
    };
    setUnavailableDays((prev) => [...prev, entry]);
    setShowUnavailModal(false);
    setIsDirty(true);
  };

  const handleAttemptLeave = (targetPath) => {
    if (isDirty) {
      setPendingLeavePath(targetPath);
      return false;
    }
    return true;
  };

  const handleTabSwitch = (nextTab) => {
    if (nextTab === activeTab) return;
    if (activeTab === 'availability' && nextTab === 'pricing' && isDirty) {
      setPendingTabSwitch(true);
      return;
    }
    setActiveTab(nextTab);
  };

  const bookingSlug = creator?.bookingSlug || creator?.username || 'aisha';

  // October 2026 starts on Thursday (offset 3 when week starts Monday)
  const octDays = Array.from({ length: 31 }, (_, i) => i + 1);
  const octLeadingEmpty = [null, null, null];

  return (
    <DashboardShell
      onBeforeNavigate={(path) => handleAttemptLeave(path)}
    >
      <div style={{ padding: '26px 34px 96px', maxWidth: 1180 }}>
        {/* Back Link */}
        <button
          type="button"
          onClick={() => {
            if (handleAttemptLeave('/bookings')) navigate('/bookings');
          }}
          style={{
            background: 'none',
            border: 'none',
            padding: 0,
            fontSize: 13,
            fontWeight: 500,
            color: '#5f5f69',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            marginBottom: 14,
          }}
        >
          <ArrowLeft size={14} />
          <span>Bookings</span>
        </button>

        {/* Header Row (Pages 40, 41, 42, 74) */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 16,
            marginBottom: 18,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 700, margin: '0 0 4px', color: '#18171d' }}>
              Availability &amp; pricing
            </h1>
            <p style={{ fontSize: 13.5, color: '#5f5f69', margin: 0 }}>
              Set when people can book you, and what your calls cost.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                border: '1px solid #e2e0e6',
                borderRadius: 10,
                padding: '8px 12px',
                background: '#ffffff',
                fontSize: 13,
                fontWeight: 500,
              }}
            >
              <Globe size={14} color="#5f5f69" />
              <select
                value={timezone}
                onChange={(e) => {
                  setTimezone(e.target.value);
                  setIsDirty(true);
                }}
                style={{
                  border: 'none',
                  outline: 'none',
                  background: 'transparent',
                  fontSize: 13,
                  fontWeight: 500,
                  color: '#18171d',
                  cursor: 'pointer',
                }}
              >
                <option value="Asia/Kolkata (IST)">Asia/Kolkata (IST)</option>
                <option value="America/New_York (EST)">America/New_York (EST)</option>
                <option value="Europe/London (GMT)">Europe/London (GMT)</option>
                <option value="Asia/Singapore (SGT)">Asia/Singapore (SGT)</option>
              </select>
            </div>

            {activeTab === 'availability' ? (
              <button
                type="button"
                disabled={!isDirty || saving}
                onClick={handleSaveAvailability}
                className="btn-dark"
                style={{ height: 39, padding: '0 18px' }}
              >
                {saving ? 'Saving…' : 'Save availability'}
              </button>
            ) : (
              <button
                type="button"
                disabled={saving}
                onClick={handleSavePricing}
                className="btn-dark"
                style={{ height: 39, padding: '0 18px' }}
              >
                {saving ? 'Saving…' : 'Save pricing'}
              </button>
            )}
          </div>
        </div>

        {/* Pill Tabs: Availability | Pricing (Page 74) */}
        <div
          style={{
            display: 'inline-flex',
            background: '#f5f6f9',
            padding: 3,
            borderRadius: 10,
            border: '1px solid #e2e0e6',
            marginBottom: 20,
          }}
        >
          <button
            type="button"
            onClick={() => handleTabSwitch('availability')}
            style={{
              border: 'none',
              borderRadius: 8,
              padding: '7px 14px',
              fontSize: 13,
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: activeTab === 'availability' ? '#18171d' : 'transparent',
              color: activeTab === 'availability' ? '#ffffff' : '#5f5f69',
            }}
          >
            <CalendarIcon size={14} />
            <span>Availability</span>
          </button>
          <button
            type="button"
            onClick={() => handleTabSwitch('pricing')}
            style={{
              border: 'none',
              borderRadius: 8,
              padding: '7px 14px',
              fontSize: 13,
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: activeTab === 'pricing' ? '#18171d' : 'transparent',
              color: activeTab === 'pricing' ? '#ffffff' : '#5f5f69',
            }}
          >
            <DollarSign size={14} />
            <span>Pricing</span>
          </button>
        </div>

        {activeTab === 'availability' ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1.75fr 1fr',
              gap: 20,
              alignItems: 'start',
            }}
          >
            {/* LEFT: WEEKLY HOURS (Pages 40, 70, 71, 72) */}
            <div
              style={{
                border: '1px solid #e2e0e6',
                borderRadius: 16,
                padding: 22,
                background: '#ffffff',
                position: 'relative',
              }}
            >
              <h2 style={{ fontSize: 16, fontWeight: 700, margin: '0 0 6px' }}>Weekly hours</h2>
              <p style={{ fontSize: 13, color: '#5f5f69', margin: '0 0 18px', lineHeight: 1.5 }}>
                Set when you’re free. Fans and brands book from these hours — you approve every
                request. Brand calls follow your AI agent’s hours while it’s on.
              </p>

              <div>
                {weeklyHours.map((dayObj, idx) => (
                  <div
                    key={dayObj.day}
                    style={{
                      borderTop: '1px solid #ecebf0',
                      padding: '15px 0',
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      gap: 12,
                      position: 'relative',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, flex: 1 }}>
                      <button
                        type="button"
                        onClick={() => toggleDayEnabled(dayObj.day)}
                        style={{
                          width: 20,
                          height: 20,
                          marginTop: 5,
                          borderRadius: 5,
                          border: dayObj.enabled ? 'none' : '1.5px solid #c8c7d0',
                          background: dayObj.enabled ? '#18171d' : '#ffffff',
                          color: '#ffffff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                        aria-label={`Toggle ${dayObj.day}`}
                      >
                        {dayObj.enabled && <Check size={13} strokeWidth={3} />}
                      </button>

                      <div style={{ width: 96, paddingTop: 4, fontSize: 14, fontWeight: 600 }}>
                        {dayObj.day}
                      </div>

                      <div style={{ flex: 1 }}>
                        {!dayObj.enabled ? (
                          <div style={{ paddingTop: 4, fontSize: 13.5, color: '#8a8a96' }}>
                            Unavailable
                          </div>
                        ) : (
                          <>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                              {dayObj.slots.map((slot, sIdx) => (
                                <span
                                  key={`${slot.start}-${slot.end}-${sIdx}`}
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 6,
                                    border: '1px solid #e2e0e6',
                                    borderRadius: 9,
                                    padding: '6px 11px',
                                    fontSize: 13,
                                    fontWeight: 500,
                                    color: '#18171d',
                                    background: '#ffffff',
                                  }}
                                >
                                  <span>
                                    {slot.start} – {slot.end}
                                  </span>
                                  {dayObj.slots.length > 1 && (
                                    <button
                                      type="button"
                                      onClick={() => removeSlot(dayObj.day, sIdx)}
                                      style={{
                                        background: 'none',
                                        border: 'none',
                                        padding: 0,
                                        color: '#8a8a96',
                                        display: 'inline-flex',
                                      }}
                                      title="Remove interval"
                                    >
                                      <X size={12} />
                                    </button>
                                  )}
                                </span>
                              ))}

                              {addingDay !== dayObj.day && (
                                <button
                                  type="button"
                                  onClick={() => openAddSlot(dayObj)}
                                  style={{
                                    width: 30,
                                    height: 30,
                                    borderRadius: 8,
                                    border: '1px solid #e2e0e6',
                                    background: '#ffffff',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: '#353241',
                                  }}
                                  title="Add hours"
                                >
                                  <Plus size={14} />
                                </button>
                              )}
                            </div>

                            {/* Inline Add Time Slot Row with Dropdown (Page 70) */}
                            {addingDay === dayObj.day && (
                              <div
                                style={{
                                  marginTop: 10,
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 8,
                                  position: 'relative',
                                }}
                              >
                                <div style={{ position: 'relative' }}>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setOpenTimeDropdown(
                                        openTimeDropdown === 'start' ? null : 'start'
                                      )
                                    }
                                    style={{
                                      border: '1.5px solid #18171d',
                                      borderRadius: 9,
                                      padding: '6px 10px',
                                      background: '#ffffff',
                                      fontSize: 13,
                                      fontWeight: 500,
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: 8,
                                    }}
                                  >
                                    <span>{newSlotStart}</span>
                                    <ChevronDown size={13} />
                                  </button>

                                  {openTimeDropdown === 'start' && (
                                    <div
                                      style={{
                                        position: 'absolute',
                                        top: '112%',
                                        left: 0,
                                        width: 210,
                                        background: '#ffffff',
                                        border: '1px solid #e2e0e6',
                                        borderRadius: 12,
                                        boxShadow: '0 16px 40px rgba(24,23,29,0.16)',
                                        zIndex: 50,
                                        overflow: 'hidden',
                                      }}
                                    >
                                      <div style={{ maxHeight: 220, overflowY: 'auto', padding: 6 }}>
                                        {TIME_OPTIONS.map((t) => {
                                          const inUse = isTimeInUse(t, dayObj.slots);
                                          const selected = t === newSlotStart;
                                          return (
                                            <button
                                              key={t}
                                              type="button"
                                              disabled={inUse}
                                              onClick={() => {
                                                setNewSlotStart(t);
                                                setOpenTimeDropdown(null);
                                              }}
                                              style={{
                                                width: '100%',
                                                padding: '7px 10px',
                                                borderRadius: 7,
                                                border: 'none',
                                                background: selected ? '#f2f1f5' : 'transparent',
                                                color: inUse ? '#a09fa8' : '#18171d',
                                                fontSize: 13,
                                                fontWeight: selected ? 600 : 400,
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                cursor: inUse ? 'not-allowed' : 'pointer',
                                              }}
                                            >
                                              <span>{t}</span>
                                              {inUse && (
                                                <span style={{ fontSize: 11.5, color: '#a09fa8' }}>
                                                  In use
                                                </span>
                                              )}
                                              {selected && !inUse && <Check size={13} />}
                                            </button>
                                          );
                                        })}
                                      </div>
                                      <div
                                        style={{
                                          padding: '8px 10px',
                                          borderTop: '1px solid #ecebf0',
                                          fontSize: 11.5,
                                          color: '#8a8a96',
                                          background: '#fafafc',
                                        }}
                                      >
                                        Times already in your hours are greyed out.
                                      </div>
                                    </div>
                                  )}
                                </div>

                                <span style={{ color: '#8a8a96' }}>–</span>

                                <div style={{ position: 'relative' }}>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setOpenTimeDropdown(openTimeDropdown === 'end' ? null : 'end')
                                    }
                                    style={{
                                      border: '1px solid #e2e0e6',
                                      borderRadius: 9,
                                      padding: '6px 10px',
                                      background: '#ffffff',
                                      fontSize: 13,
                                      fontWeight: 500,
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: 8,
                                    }}
                                  >
                                    <span>{newSlotEnd}</span>
                                    <ChevronDown size={13} />
                                  </button>

                                  {openTimeDropdown === 'end' && (
                                    <div
                                      style={{
                                        position: 'absolute',
                                        top: '112%',
                                        left: 0,
                                        width: 190,
                                        background: '#ffffff',
                                        border: '1px solid #e2e0e6',
                                        borderRadius: 12,
                                        boxShadow: '0 16px 40px rgba(24,23,29,0.16)',
                                        zIndex: 50,
                                        maxHeight: 220,
                                        overflowY: 'auto',
                                        padding: 6,
                                      }}
                                    >
                                      {TIME_OPTIONS.filter(
                                        (t) => timeToMinutes(t) > timeToMinutes(newSlotStart)
                                      ).map((t) => (
                                        <button
                                          key={t}
                                          type="button"
                                          onClick={() => {
                                            setNewSlotEnd(t);
                                            setOpenTimeDropdown(null);
                                          }}
                                          style={{
                                            width: '100%',
                                            padding: '7px 10px',
                                            borderRadius: 7,
                                            border: 'none',
                                            background: t === newSlotEnd ? '#f2f1f5' : 'transparent',
                                            textAlign: 'left',
                                            fontSize: 13,
                                          }}
                                        >
                                          {t}
                                        </button>
                                      ))}
                                    </div>
                                  )}
                                </div>

                                <button
                                  type="button"
                                  onClick={() => confirmAddSlot(dayObj.day)}
                                  style={{
                                    width: 30,
                                    height: 30,
                                    borderRadius: 8,
                                    border: 'none',
                                    background: '#18171d',
                                    color: '#ffffff',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                  }}
                                >
                                  <Check size={14} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setAddingDay(null);
                                    setOpenTimeDropdown(null);
                                  }}
                                  style={{
                                    width: 30,
                                    height: 30,
                                    borderRadius: 8,
                                    border: '1px solid #e2e0e6',
                                    background: '#ffffff',
                                    color: '#5f5f69',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                  }}
                                >
                                  <X size={14} />
                                </button>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => openCopyPopover(dayObj)}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: '5px 6px',
                        fontSize: 12.5,
                        fontWeight: 500,
                        color: copyFromDay === dayObj.day ? '#18171d' : '#6c6c77',
                      }}
                    >
                      Copy
                    </button>

                    {/* Copy Hours Popover (Pages 71 & 72) */}
                    {copyFromDay === dayObj.day && (
                      <div
                        style={{
                          position: 'absolute',
                          right: 0,
                          top: idx > 4 ? 'auto' : '85%',
                          bottom: idx > 4 ? '85%' : 'auto',
                          width: 280,
                          background: '#ffffff',
                          border: '1px solid #e2e0e6',
                          borderRadius: 14,
                          boxShadow: '0 18px 46px rgba(24,23,29,0.16)',
                          padding: 16,
                          zIndex: 60,
                        }}
                      >
                        <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>
                          Copy {dayObj.day}’s hours to
                        </div>
                        <div style={{ fontSize: 12, color: '#6c6c77', marginBottom: 12 }}>
                          {dayObj.enabled && dayObj.slots.length > 0
                            ? dayObj.slots.map((s) => `${s.start} – ${s.end}`).join(', ')
                            : 'Unavailable'}
                        </div>

                        {(() => {
                          const others = weeklyHours.filter((d) => d.day !== dayObj.day);
                          const sameDays = others.filter((d) =>
                            dayObj.enabled
                              ? d.enabled && slotsEqual(d.slots, dayObj.slots)
                              : !d.enabled
                          );
                          return (
                            <>
                              {sameDays.length > 0 && (
                                <div
                                  style={{
                                    background: '#f5f6f9',
                                    borderRadius: 8,
                                    padding: '7px 10px',
                                    fontSize: 11.5,
                                    color: '#5f5f69',
                                    marginBottom: 10,
                                  }}
                                >
                                  {sameDays.map((d) => d.day.slice(0, 3)).join(', ')} already have
                                  these hours — nothing to copy there.
                                </div>
                              )}

                              <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginBottom: 12 }}>
                                {others.map((other) => {
                                  const isSame = dayObj.enabled
                                    ? other.enabled && slotsEqual(other.slots, dayObj.slots)
                                    : !other.enabled;
                                  const checked = copyTargets.includes(other.day);
                                  return (
                                    <label
                                      key={other.day}
                                      style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        fontSize: 13,
                                        color: isSame ? '#a09fa8' : '#18171d',
                                        cursor: isSame ? 'default' : 'pointer',
                                      }}
                                    >
                                      <span style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                                        <input
                                          type="checkbox"
                                          disabled={isSame}
                                          checked={checked}
                                          onChange={(e) => {
                                            if (e.target.checked) {
                                              setCopyTargets((p) => [...p, other.day]);
                                            } else {
                                              setCopyTargets((p) =>
                                                p.filter((x) => x !== other.day)
                                              );
                                            }
                                          }}
                                          style={{ width: 15, height: 15, accentColor: '#18171d' }}
                                        />
                                        <span>{other.day}</span>
                                      </span>
                                      {isSame ? (
                                        <span style={{ fontSize: 11.5, color: '#a09fa8' }}>
                                          Same hours
                                        </span>
                                      ) : !other.enabled && dayObj.enabled ? (
                                        <span style={{ fontSize: 11.5, color: '#8a8a96' }}>
                                          Turns it on
                                        </span>
                                      ) : null}
                                    </label>
                                  );
                                })}
                              </div>
                            </>
                          );
                        })()}

                        <div style={{ fontSize: 11.5, color: '#8a8a96', marginBottom: 12 }}>
                          Replaces the hours on the days you pick.
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                          <button
                            type="button"
                            onClick={() => setCopyFromDay(null)}
                            className="btn-outline"
                            style={{ padding: '6px 12px', fontSize: 12.5 }}
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={copyTargets.length === 0}
                            onClick={applyCopyHours}
                            className="btn-dark"
                            style={{ padding: '6px 12px', fontSize: 12.5 }}
                          >
                            {copyTargets.length === 1
                              ? `Copy to ${copyTargets[0]}`
                              : `Copy to ${copyTargets.length} days`}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Shield Notice (Page 40) */}
              <div
                style={{
                  marginTop: 10,
                  background: '#f5f6f9',
                  borderRadius: 12,
                  padding: '13px 16px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 10,
                  fontSize: 12.5,
                  color: '#5f5f69',
                  lineHeight: 1.5,
                }}
              >
                <Shield size={15} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>
                  Changes to your hours only apply to new bookings — calls already booked won’t
                  change. Every request needs your approval, and unanswered requests expire after
                  48h or 2h before the call.
                </span>
              </div>
            </div>

            {/* RIGHT COLUMN: Unavailable days, Booking rules, Barter collaborations */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Unavailable Days */}
              <div
                style={{
                  border: '1px solid #e2e0e6',
                  borderRadius: 16,
                  padding: 20,
                  background: '#ffffff',
                }}
              >
                <h2 style={{ fontSize: 15.5, fontWeight: 700, margin: '0 0 6px' }}>
                  Unavailable days
                </h2>
                <p style={{ fontSize: 12.5, color: '#5f5f69', margin: '0 0 14px', lineHeight: 1.45 }}>
                  No one can book you on these days. If your AI agent is on, it still takes brand
                  calls.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 12 }}>
                  {unavailableDays.map((u) => (
                    <div
                      key={u.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        background: '#f5f6f9',
                        borderRadius: 10,
                        padding: '10px 12px',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ textAlign: 'center', minWidth: 42 }}>
                          <div style={{ fontSize: 10, fontWeight: 700, color: '#8a8a96' }}>
                            {u.monthLabel}
                          </div>
                          <div style={{ fontSize: 14, fontWeight: 700, color: '#18171d' }}>
                            {u.dayRangeLabel}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: 13.5, fontWeight: 600, color: '#18171d' }}>
                            {u.note}
                          </div>
                          <div style={{ fontSize: 11.5, color: '#6c6c77' }}>
                            Unavailable all day
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setUnavailableDays((prev) => prev.filter((item) => item.id !== u.id));
                          setIsDirty(true);
                        }}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#8a8a96',
                          padding: 4,
                        }}
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setRangeStartDay(20);
                    setRangeEndDay(22);
                    setUnavailNote('Goa shoot');
                    setShowUnavailModal(true);
                  }}
                  className="btn-outline"
                  style={{ width: '100%' }}
                >
                  Add unavailable days
                </button>
              </div>

              {/* Booking rules */}
              <div
                style={{
                  border: '1px solid #e2e0e6',
                  borderRadius: 16,
                  padding: 20,
                  background: '#ffffff',
                }}
              >
                <h2 style={{ fontSize: 15.5, fontWeight: 700, margin: '0 0 4px' }}>
                  Booking rules
                </h2>
                <p style={{ fontSize: 12.5, color: '#5f5f69', margin: '0 0 16px' }}>
                  Recommended settings — most creators keep these.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {[
                    {
                      label: 'Break between calls',
                      key: 'breakMinutes',
                      options: ['0 min', '15 min', '30 min'],
                    },
                    {
                      label: 'Notice before a booking',
                      key: 'noticeHours',
                      options: ['2 hours', '12 hours', '24 hours', '48 hours'],
                    },
                    {
                      label: 'Book up to',
                      key: 'bookAheadDays',
                      options: ['7 days ahead', '14 days ahead', '30 days ahead', '60 days ahead'],
                    },
                  ].map((rule) => (
                    <div
                      key={rule.key}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <span style={{ fontSize: 13.5, color: '#18171d' }}>{rule.label}</span>
                      <select
                        value={bookingRules[rule.key]}
                        onChange={(e) => {
                          setBookingRules((r) => ({ ...r, [rule.key]: e.target.value }));
                          setIsDirty(true);
                        }}
                        style={{
                          border: '1px solid #e2e0e6',
                          borderRadius: 8,
                          padding: '6px 10px',
                          fontSize: 13,
                          fontWeight: 500,
                          background: '#ffffff',
                        }}
                      >
                        {rule.options.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setBookingRules({
                      breakMinutes: '15 min',
                      noticeHours: '24 hours',
                      bookAheadDays: '30 days ahead',
                    });
                    setIsDirty(true);
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    marginTop: 14,
                    fontSize: 12.5,
                    fontWeight: 600,
                    color: '#18171d',
                  }}
                >
                  Reset to recommended
                </button>
              </div>

              {/* Barter collaborations (Page 40) */}
              <div
                style={{
                  border: '1px solid #e2e0e6',
                  borderRadius: 16,
                  padding: 20,
                  background: '#ffffff',
                }}
              >
                <h2 style={{ fontSize: 15.5, fontWeight: 700, margin: '0 0 6px' }}>
                  Barter collaborations
                </h2>
                <p style={{ fontSize: 12.5, color: '#5f5f69', lineHeight: 1.5, margin: '0 0 12px' }}>
                  Whether brands can offer you a product-exchange deal instead of a paid one — based
                  on your Instagram follower count.
                </p>
                <div
                  style={{
                    fontSize: 12.5,
                    fontWeight: 600,
                    color: '#18171d',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    marginBottom: 8,
                  }}
                >
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#18171d' }} />
                  <span>Available to you — under 10,000 Instagram followers</span>
                </div>
                <p style={{ fontSize: 12, color: '#6c6c77', lineHeight: 1.45, margin: 0 }}>
                  AI never takes a barter call, even if your AI agent is on. You’ll handle those
                  yourself.
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* PRICING TAB */
          <div style={{ maxWidth: 680, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div
              style={{
                border: '1px solid #e2e0e6',
                borderRadius: 16,
                padding: 24,
                background: '#ffffff',
              }}
            >
              <h2 style={{ fontSize: 16, fontWeight: 700, margin: '0 0 6px' }}>
                1:1 Call Pricing
              </h2>
              <p style={{ fontSize: 13, color: '#5f5f69', margin: '0 0 20px' }}>
                Set prices for fan video calls, voice calls, and brand discovery calls.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[
                  {
                    label: '1:1 Video call (30 min)',
                    enabledKey: 'video30Enabled',
                    priceKey: 'video30Price',
                  },
                  {
                    label: '1:1 Voice call (15 min)',
                    enabledKey: 'voice15Enabled',
                    priceKey: 'voice15Price',
                  },
                  {
                    label: 'Brand collab call (30 min)',
                    enabledKey: 'brandCallEnabled',
                    priceKey: 'brandCallPrice',
                  },
                ].map((tier) => (
                  <div
                    key={tier.priceKey}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '14px 16px',
                      border: '1px solid #e2e0e6',
                      borderRadius: 12,
                    }}
                  >
                    <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 600, fontSize: 14 }}>
                      <input
                        type="checkbox"
                        checked={Boolean(pricing[tier.enabledKey])}
                        onChange={(e) =>
                          setPricing((p) => ({ ...p, [tier.enabledKey]: e.target.checked }))
                        }
                        style={{ width: 16, height: 16, accentColor: '#18171d' }}
                      />
                      <span>{tier.label}</span>
                    </label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontWeight: 600, color: '#5f5f69' }}>₹</span>
                      <input
                        type="number"
                        value={pricing[tier.priceKey]}
                        onChange={(e) =>
                          setPricing((p) => ({
                            ...p,
                            [tier.priceKey]: Number(e.target.value) || 0,
                          }))
                        }
                        style={{
                          width: 110,
                          height: 36,
                          borderRadius: 8,
                          border: '1px solid #e2e0e6',
                          padding: '0 10px',
                          fontWeight: 600,
                        }}
                      />
                    </div>
                  </div>
                ))}

                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '14px 16px',
                    background: '#f5f6f9',
                    borderRadius: 12,
                    cursor: 'pointer',
                  }}
                >
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>Let AI take brand calls</div>
                    <div style={{ fontSize: 12.5, color: '#5f5f69' }}>
                      Your AI agent qualifies brand budget &amp; timeline and sends you a summary.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(pricing.aiAgentBrandCalls)}
                    onChange={(e) =>
                      setPricing((p) => ({ ...p, aiAgentBrandCalls: e.target.checked }))
                    }
                    style={{ width: 18, height: 18, accentColor: '#18171d' }}
                  />
                </label>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Floating Bottom-Right Booking Link Pill (Pages 40, 70, 71, 86) */}
      <div
        style={{
          position: 'fixed',
          bottom: 22,
          right: 28,
          background: '#ffffff',
          border: '1px solid #e2e0e6',
          borderRadius: 14,
          boxShadow: '0 10px 30px rgba(24,23,29,0.1)',
          padding: '8px 10px 8px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          zIndex: 80,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <Link2 size={15} color="#5f5f69" />
          <div>
            <div style={{ fontSize: 11, color: '#8a8a96' }}>Your booking page</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#18171d' }}>
              creator.link/{bookingSlug}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(`https://creator.link/${bookingSlug}`).catch(() => {});
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
          }}
          className="btn-outline"
          style={{ padding: '7px 12px', fontSize: 12.5 }}
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
        <button
          type="button"
          onClick={() => {
            if (handleAttemptLeave(`/creator/${bookingSlug}`)) {
              navigate(`/creator/${bookingSlug}`);
            }
          }}
          className="btn-dark"
          style={{ padding: '7px 14px', fontSize: 12.5 }}
        >
          <ArrowUpRight size={13} />
          <span>Open</span>
        </button>
      </div>

      {/* Availability Saved Green Toast (Page 42) */}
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
            gap: 10,
            fontSize: 13.5,
            fontWeight: 500,
            zIndex: 980,
          }}
        >
          <Check size={16} />
          <span>{toast}</span>
        </div>
      )}

      {/* ADD UNAVAILABLE DAYS MODAL (Page 86) */}
      {showUnavailModal && (
        <div className="modal-backdrop">
          <div className="modal-card" style={{ width: 470, padding: '24px 26px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
              <div>
                <h2 style={{ fontSize: 18, fontWeight: 700, margin: '0 0 4px' }}>
                  Add unavailable days
                </h2>
                <p style={{ fontSize: 13, color: '#5f5f69', margin: 0 }}>
                  Pick the days you’re not available. No one can book you on these days.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowUnavailModal(false)}
                style={{ background: 'none', border: 'none', color: '#5f5f69', padding: 4 }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Calendar Card */}
            <div
              style={{
                border: '1px solid #e2e0e6',
                borderRadius: 14,
                padding: 16,
                marginBottom: 14,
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
                <ChevronLeft size={16} color="#8a8a96" />
                <strong style={{ fontSize: 14 }}>October 2026</strong>
                <ChevronRight size={16} color="#8a8a96" />
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(7, 1fr)',
                  textAlign: 'center',
                  fontSize: 12,
                  color: '#8a8a96',
                  marginBottom: 8,
                }}
              >
                {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((wd) => (
                  <div key={wd}>{wd}</div>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', rowGap: 6 }}>
                {octLeadingEmpty.map((_, i) => (
                  <div key={`empty-${i}`} />
                ))}
                {octDays.map((dayNum) => {
                  const blocked = existingBlockedDays.has(dayNum);
                  const s = Math.min(rangeStartDay || 0, rangeEndDay || rangeStartDay || 0);
                  const e = Math.max(rangeStartDay || 0, rangeEndDay || rangeStartDay || 0);
                  const isEdge = dayNum === s || dayNum === e;
                  const isMiddle = dayNum > s && dayNum < e;

                  return (
                    <button
                      key={dayNum}
                      type="button"
                      disabled={blocked}
                      onClick={() => handleDayCellClick(dayNum)}
                      style={{
                        height: 36,
                        border: 'none',
                        borderRadius: isEdge ? 8 : isMiddle ? 0 : 8,
                        background: isEdge
                          ? '#18171d'
                          : isMiddle
                          ? '#ecebf0'
                          : blocked
                          ? '#f5f6f9'
                          : 'transparent',
                        color: isEdge ? '#ffffff' : blocked ? '#b4b3bd' : '#18171d',
                        fontWeight: isEdge || isMiddle ? 600 : 500,
                        fontSize: 13,
                        cursor: blocked ? 'not-allowed' : 'pointer',
                      }}
                    >
                      {dayNum}
                    </button>
                  );
                })}
              </div>

              {unavailableDays.length > 0 && (
                <div style={{ fontSize: 11.5, color: '#8a8a96', marginTop: 12 }}>
                  Oct {unavailableDays[0].dayRangeLabel} is already unavailable (
                  {unavailableDays[0].note})
                </div>
              )}
            </div>

            {rangeStartDay && (
              <div
                style={{
                  background: '#f5f6f9',
                  borderRadius: 10,
                  padding: '9px 12px',
                  fontSize: 13,
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 12,
                }}
              >
                <CalendarIcon size={14} color="#5f5f69" />
                <span>
                  Oct {Math.min(rangeStartDay, rangeEndDay || rangeStartDay)} – Oct{' '}
                  {Math.max(rangeStartDay, rangeEndDay || rangeStartDay)} ·{' '}
                  {Math.abs((rangeEndDay || rangeStartDay) - rangeStartDay) + 1} days unavailable
                </span>
              </div>
            )}

            <div style={{ marginBottom: 12 }}>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>
                Note for yourself <span style={{ fontWeight: 400, color: '#8a8a96' }}>(optional)</span>
              </label>
              <input
                value={unavailNote}
                onChange={(e) => setUnavailNote(e.target.value)}
                placeholder="e.g. Goa shoot"
                style={{
                  width: '100%',
                  height: 40,
                  borderRadius: 10,
                  border: '1px solid #e2e0e6',
                  padding: '0 12px',
                  fontSize: 13.5,
                }}
              />
            </div>

            {conflictingUpcomingBookings.length > 0 && (
              <div
                style={{
                  background: '#fff4e5',
                  border: '1px solid #f7dec0',
                  borderRadius: 12,
                  padding: 14,
                  marginBottom: 18,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 13,
                    fontWeight: 700,
                    color: '#b06810',
                    marginBottom: 8,
                  }}
                >
                  <AlertTriangle size={14} />
                  <span>
                    {conflictingUpcomingBookings.length} booked calls fall on these days
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 8 }}>
                  {conflictingUpcomingBookings.map((b) => (
                    <div key={b.id} style={{ fontSize: 12.5, color: '#18171d' }}>
                      <strong>{b.callerName}</strong>{' '}
                      <span style={{ color: '#5f5f69' }}>
                        {b.dateLabel} · {b.timeRange.split('–')[0].trim()} · {b.callType}
                      </span>
                    </div>
                  ))}
                </div>
                <div style={{ fontSize: 12, color: '#b06810', lineHeight: 1.45 }}>
                  These calls stay booked. If you can’t make one, cancel it from Upcoming — they’ll
                  get your booking link to pick another time.
                </div>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button
                type="button"
                onClick={() => setShowUnavailModal(false)}
                className="btn-outline"
              >
                Cancel
              </button>
              <button type="button" onClick={confirmAddUnavailable} className="btn-dark">
                Add unavailable days
              </button>
            </div>
          </div>
        </div>
      )}

      {/* UNSAVED CHANGES: SWITCH TO PRICING MODAL (Page 74) */}
      {pendingTabSwitch && (
        <div className="modal-backdrop">
          <div className="modal-card" style={{ width: 390, padding: '24px 24px 20px', textAlign: 'center' }}>
            <h2 style={{ fontSize: 17, fontWeight: 700, margin: '0 0 8px' }}>
              Save changes to availability?
            </h2>
            <p style={{ fontSize: 13, color: '#5f5f69', margin: '0 0 20px', lineHeight: 1.5 }}>
              You changed your weekly hours. Save them before you switch to Pricing, or they’ll be
              lost.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 10, marginBottom: 12 }}>
              <button
                type="button"
                onClick={() => {
                  setIsDirty(false);
                  setPendingTabSwitch(false);
                  setActiveTab('pricing');
                }}
                className="btn-outline"
              >
                Discard
              </button>
              <button
                type="button"
                onClick={async () => {
                  await handleSaveAvailability();
                  setPendingTabSwitch(false);
                  setActiveTab('pricing');
                }}
                className="btn-dark"
              >
                Save availability
              </button>
            </div>
            <button
              type="button"
              onClick={() => setPendingTabSwitch(false)}
              style={{
                background: 'none',
                border: 'none',
                fontSize: 13,
                fontWeight: 600,
                color: '#18171d',
              }}
            >
              Stay on Availability
            </button>
          </div>
        </div>
      )}

      {/* UNSAVED CHANGES: LEAVE PAGE MODAL (Page 77) */}
      {pendingLeavePath && (
        <div className="modal-backdrop">
          <div className="modal-card" style={{ width: 390, padding: '24px 24px 20px', textAlign: 'center' }}>
            <h2 style={{ fontSize: 17, fontWeight: 700, margin: '0 0 8px' }}>
              Save changes to availability?
            </h2>
            <p style={{ fontSize: 13, color: '#5f5f69', margin: '0 0 20px', lineHeight: 1.5 }}>
              You changed your weekly hours. If you leave now, these changes won’t be saved.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 10, marginBottom: 12 }}>
              <button
                type="button"
                onClick={() => {
                  const dest = pendingLeavePath;
                  setIsDirty(false);
                  setPendingLeavePath(null);
                  navigate(dest);
                }}
                className="btn-outline"
              >
                Discard
              </button>
              <button
                type="button"
                onClick={async () => {
                  const dest = pendingLeavePath;
                  await handleSaveAvailability();
                  setPendingLeavePath(null);
                  navigate(dest);
                }}
                className="btn-dark"
              >
                Save and leave
              </button>
            </div>
            <button
              type="button"
              onClick={() => setPendingLeavePath(null)}
              style={{
                background: 'none',
                border: 'none',
                fontSize: 13,
                fontWeight: 600,
                color: '#18171d',
              }}
            >
              Keep editing
            </button>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
