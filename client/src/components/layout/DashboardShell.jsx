import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart2,
  BookOpen,
  Calendar,
  ChevronRight,
  ChevronsUpDown,
  Handshake,
  Home,
  Image as ImageIcon,
  LogOut,
  MessageSquare,
  RotateCcw,
  Video,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function DashboardShell({
  children,
  onBeforeNavigate,
  globalAlert,
  onDismissGlobalAlert,
  onOpenLobby,
  onResetDemo,
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const { creator, logout } = useAuth();
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const initials = creator?.displayInitials || 'AK';
  const siteSlug = creator?.username || 'aanya';
  const accountName = creator?.accountName || 'Karina Dang';
  const accountEmail = creator?.accountEmail || 'karinadang.design@gmail.com';
  const accountInitials = accountName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const tryNavigate = (path) => {
    if (path === location.pathname) return;
    if (onBeforeNavigate && !onBeforeNavigate(path)) {
      return;
    }
    navigate(path);
  };

  const navGroups = [
    {
      label: 'OVERVIEW',
      items: [
        { label: 'Home', path: '/home', icon: Home },
        { label: 'Bookings', path: '/bookings', icon: Calendar },
        { label: 'Messages', path: '/messages', icon: MessageSquare },
        { label: 'Analytics', path: '/analytics', icon: BarChart2 },
      ],
    },
    {
      label: 'MAIN',
      items: [
        { label: 'Brands & Work', path: '/brands', icon: Handshake, badge: 3 },
        { label: 'DM Automation', path: '/dm-automation', icon: Zap },
        { label: 'Scheduling Posts', path: '/scheduling', icon: ImageIcon },
      ],
    },
    {
      label: 'MORE',
      items: [
        { label: 'Wallet & Earnings', path: '/wallet', icon: Wallet },
        { label: 'Learn & Earn', path: '/learn', icon: BookOpen },
      ],
    },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#ffffff' }}>
      {/* Left Sidebar (240px fixed) */}
      <aside
        style={{
          width: 240,
          flexShrink: 0,
          background: '#f8f8fa',
          borderRight: '1px solid #e2e0e6',
          display: 'flex',
          flexDirection: 'column',
          padding: '18px 14px 14px',
          position: 'sticky',
          top: 0,
          height: '100vh',
          overflowY: 'auto',
        }}
      >
        {/* Brand */}
        <div
          onClick={() => tryNavigate('/bookings')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '2px 6px 18px',
            cursor: 'pointer',
          }}
        >
          <div
            style={{
              width: 22,
              height: 22,
              borderRadius: 6,
              background: '#18171d',
            }}
          />
          <span style={{ fontSize: 15, fontWeight: 700, color: '#18171d' }}>Creators.app</span>
        </div>

        {/* YOUR WEBSITE */}
        <div style={{ marginBottom: 18 }}>
          <div
            style={{
              fontSize: 10.5,
              fontWeight: 600,
              letterSpacing: '0.06em',
              color: '#8a8a96',
              padding: '0 6px 8px',
            }}
          >
            YOUR WEBSITE
          </div>
          <button
            type="button"
            onClick={() => tryNavigate('/onboarding/website')}
            style={{
              width: '100%',
              background: '#ffffff',
              border: '1px solid #e2e0e6',
              borderRadius: 12,
              padding: '8px 10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
              <span
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  background: '#2b2a33',
                  color: '#ffffff',
                  fontSize: 11,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {initials}
              </span>
              <span
                style={{
                  fontSize: 12.5,
                  fontWeight: 500,
                  color: '#353241',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                creators.app/{siteSlug}
              </span>
            </div>
            <ChevronRight size={14} color="#8a8a96" style={{ flexShrink: 0 }} />
          </button>
        </div>

        {/* Navigation Groups */}
        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 18 }}>
          {navGroups.map((group) => (
            <div key={group.label}>
              <div
                style={{
                  fontSize: 10.5,
                  fontWeight: 600,
                  letterSpacing: '0.06em',
                  color: '#8a8a96',
                  padding: '0 8px 6px',
                }}
              >
                {group.label}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.path === '/bookings'
                      ? location.pathname.startsWith('/bookings')
                      : location.pathname === item.path;
                  return (
                    <button
                      key={item.path}
                      type="button"
                      onClick={() => tryNavigate(item.path)}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '9px 10px',
                        borderRadius: 9,
                        border: active ? '1px solid #e7e5ec' : '1px solid transparent',
                        background: active ? '#ffffff' : 'transparent',
                        color: active ? '#18171d' : '#4a4854',
                        fontWeight: active ? 600 : 500,
                        fontSize: 13.5,
                        boxShadow: active ? '0 1px 2px rgba(24,23,29,0.04)' : 'none',
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Icon size={16} color={active ? '#18171d' : '#6c6c77'} />
                        <span>{item.label}</span>
                      </span>
                      {item.badge && (
                        <span
                          style={{
                            width: 19,
                            height: 19,
                            borderRadius: '50%',
                            background: '#e5484d',
                            color: '#ffffff',
                            fontSize: 11,
                            fontWeight: 700,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom User Switcher (Pages 39-86) */}
        <div style={{ position: 'relative', marginTop: 12 }}>
          {accountMenuOpen && (
            <div
              style={{
                position: 'absolute',
                bottom: '108%',
                left: 0,
                right: 0,
                background: '#ffffff',
                border: '1px solid #e2e0e6',
                borderRadius: 12,
                boxShadow: '0 12px 30px rgba(24,23,29,0.12)',
                padding: 6,
                zIndex: 40,
              }}
            >
              {onResetDemo && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      onResetDemo('first-time');
                    }}
                    style={{
                      width: '100%',
                      padding: '8px 10px',
                      border: 'none',
                      background: 'none',
                      borderRadius: 8,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      fontSize: 12.5,
                      color: '#353241',
                      textAlign: 'left',
                    }}
                  >
                    <RotateCcw size={14} />
                    <span>Preview First-Time Bookings</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      onResetDemo('active');
                    }}
                    style={{
                      width: '100%',
                      padding: '8px 10px',
                      border: 'none',
                      background: 'none',
                      borderRadius: 8,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      fontSize: 12.5,
                      color: '#353241',
                      textAlign: 'left',
                    }}
                  >
                    <RotateCcw size={14} />
                    <span>Reset Demo Bookings</span>
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/auth');
                }}
                style={{
                  width: '100%',
                  padding: '8px 10px',
                  border: 'none',
                  background: 'none',
                  borderRadius: 8,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: 12.5,
                  color: '#d9383e',
                  textAlign: 'left',
                }}
              >
                <LogOut size={14} />
                <span>Sign out</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setAccountMenuOpen((o) => !o)}
            style={{
              width: '100%',
              background: '#ffffff',
              border: '1px solid #e2e0e6',
              borderRadius: 12,
              padding: '9px 10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              textAlign: 'left',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
              <span
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: '50%',
                  background: '#2b2a33',
                  color: '#ffffff',
                  fontSize: 11,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {accountInitials || 'KD'}
              </span>
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: 12.5,
                    fontWeight: 600,
                    color: '#18171d',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {accountName}
                </div>
                <div
                  style={{
                    fontSize: 11,
                    color: '#6c6c77',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {accountEmail}
                </div>
              </div>
            </div>
            <ChevronsUpDown size={14} color="#8a8a96" style={{ flexShrink: 0 }} />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div style={{ flex: 1, minWidth: 0, position: 'relative' }}>{children}</div>

      {/* Global Call Notification Popup (Pages 78 & 79 — Any Dashboard Page) */}
      {globalAlert && (
        <div
          style={{
            position: 'fixed',
            top: 22,
            right: 26,
            width: 356,
            background: '#ffffff',
            borderRadius: 16,
            border: '1px solid #e2e0e6',
            boxShadow: '0 18px 48px rgba(24,23,29,0.16)',
            padding: 18,
            zIndex: 900,
            animation: 'modalFadeIn 0.16s ease-out',
          }}
        >
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                background: '#f2f1f5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: 14,
                color: '#353241',
                flexShrink: 0,
              }}
            >
              {globalAlert.callerInitial || 'K'}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontSize: 10.5,
                  fontWeight: 700,
                  letterSpacing: '0.05em',
                  color: globalAlert.type === 'live' ? '#d9423e' : '#5f5f69',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  marginBottom: 3,
                }}
              >
                {globalAlert.type === 'live' && (
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      background: '#d9423e',
                      display: 'inline-block',
                    }}
                  />
                )}
                <span>{globalAlert.type === 'live' ? 'LIVE NOW' : 'STARTS IN 10 MIN'}</span>
              </div>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 700,
                  color: '#18171d',
                  lineHeight: 1.35,
                  marginBottom: 3,
                }}
              >
                {globalAlert.type === 'live'
                  ? `${globalAlert.callerName.split(' ')[0]} is waiting — your call has started`
                  : `Your call with ${globalAlert.callerName.split(' ')[0]} is coming up`}
              </div>
              <div style={{ fontSize: 12.5, color: '#5f5f69' }}>
                {globalAlert.callerName} · {globalAlert.callType} · {globalAlert.durationMin} min
              </div>
            </div>
            <button
              type="button"
              onClick={onDismissGlobalAlert}
              style={{
                background: 'none',
                border: 'none',
                padding: 2,
                color: '#8a8a96',
              }}
            >
              <X size={15} />
            </button>
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
            <button
              type="button"
              onClick={onDismissGlobalAlert}
              className="btn-outline"
              style={{ flex: 1, height: 38, fontSize: 13 }}
            >
              {globalAlert.type === 'live' ? 'Dismiss' : 'Remind me in 5 min'}
            </button>
            <button
              type="button"
              onClick={() => onOpenLobby && onOpenLobby(globalAlert)}
              style={{
                flex: 1,
                height: 38,
                borderRadius: 10,
                border: 'none',
                background: globalAlert.type === 'live' ? '#d9423e' : '#18171d',
                color: '#ffffff',
                fontSize: 13,
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              <Video size={14} />
              <span>{globalAlert.type === 'live' ? 'Join now' : 'Open lobby'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
