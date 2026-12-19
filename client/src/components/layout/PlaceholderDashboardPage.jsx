import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Calendar } from 'lucide-react';
import DashboardShell from '../layout/DashboardShell';
import { CallLobbyModal } from '../bookings/BookingsModals';
import { useAuth } from '../../context/AuthContext';

export default function PlaceholderDashboardPage({ title }) {
  const navigate = useNavigate();
  const { creator } = useAuth();
  const [globalAlert, setGlobalAlert] = useState(null);
  const [lobbyCall, setLobbyCall] = useState(null);

  const firstName = creator?.firstName || 'Aanya';
  const isHome = title === 'Home';

  return (
    <DashboardShell
      globalAlert={globalAlert}
      onDismissGlobalAlert={() => setGlobalAlert(null)}
      onOpenLobby={(c) => {
        setGlobalAlert(null);
        setLobbyCall(c);
      }}
    >
      <div style={{ padding: '28px 34px', maxWidth: 1180 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 24,
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 700, margin: '0 0 4px', color: '#18171d' }}>
              {isHome ? `Good afternoon, ${firstName}` : title}
            </h1>
            <p style={{ fontSize: 13.5, color: '#5f5f69', margin: 0 }}>
              {isHome
                ? 'Here’s what’s happening with your page today.'
                : `Manage your ${title.toLowerCase()} workspace or jump back to Bookings.`}
            </p>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              onClick={() =>
                setGlobalAlert({
                  type: 'soon',
                  callerName: 'Kabir Singh',
                  callerInitial: 'K',
                  callType: 'Video',
                  durationMin: 30,
                })
              }
              className="btn-outline"
              style={{ fontSize: 12.5 }}
            >
              <Bell size={14} />
              <span>Preview 10m alert</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setGlobalAlert({
                  type: 'live',
                  callerName: 'Kabir Singh',
                  callerInitial: 'K',
                  callType: 'Video',
                  durationMin: 30,
                })
              }
              className="btn-outline"
              style={{ fontSize: 12.5 }}
            >
              <Bell size={14} />
              <span>Preview Live alert</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/bookings')}
              className="btn-dark"
              style={{ fontSize: 13 }}
            >
              <Calendar size={14} />
              <span>Go to Bookings</span>
            </button>
          </div>
        </div>

        {/* Skeleton overview matching Pages 78 & 79 */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 14,
            marginBottom: 18,
          }}
        >
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              style={{
                height: 88,
                borderRadius: 12,
                border: '1px solid #ecebf0',
                padding: 16,
              }}
            >
              <div
                style={{
                  width: 68,
                  height: 8,
                  borderRadius: 4,
                  background: '#e2e0e6',
                  marginBottom: 12,
                }}
              />
              <div
                style={{
                  width: 44,
                  height: 18,
                  borderRadius: 6,
                  background: '#e7e6ec',
                }}
              />
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          {[1, 2].map((panel) => (
            <div
              key={panel}
              style={{
                height: 290,
                borderRadius: 14,
                border: '1px solid #ecebf0',
                padding: 20,
              }}
            >
              <div
                style={{
                  width: '62%',
                  height: 10,
                  borderRadius: 4,
                  background: '#dcdad4',
                  marginBottom: 16,
                }}
              />
              {[78, 52, 68, 44].map((w, idx) => (
                <div
                  key={idx}
                  style={{
                    width: `${w}%`,
                    height: 8,
                    borderRadius: 4,
                    background: '#eae9ef',
                    marginBottom: 12,
                  }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {lobbyCall && <CallLobbyModal call={lobbyCall} onClose={() => setLobbyCall(null)} />}
    </DashboardShell>
  );
}
