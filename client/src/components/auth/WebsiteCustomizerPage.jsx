import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, CreditCard, Image as ImageIcon, Link2, Lock, Play, Send, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

const THEME_COLORS = [
  { id: 'purple', label: 'Purple', hex: '#592eff', gradient: 'linear-gradient(135deg, #24124d, #592eff)' },
  { id: 'charcoal', label: 'Charcoal', hex: '#18171d', gradient: 'linear-gradient(135deg, #18171d, #3a3846)' },
  { id: 'orange', label: 'Orange', hex: '#ff5a00', gradient: 'linear-gradient(135deg, #7c2600, #ff5a00)' },
  { id: 'red', label: 'Red', hex: '#e52822', gradient: 'linear-gradient(135deg, #6b1210, #e52822)' },
];

const THEME_FONTS = [
  { id: 'Geist', label: 'Geist' },
  { id: 'Figtree', label: 'Figtree' },
  { id: 'DM Sans', label: 'DM Sans' },
  { id: 'Urbanist', label: 'Urbanist' },
];

export default function WebsiteCustomizerPage() {
  const navigate = useNavigate();
  const { creator, setCreator } = useAuth();
  const [selectedColor, setSelectedColor] = useState(creator?.websiteTheme?.color || 'purple');
  const [selectedFont, setSelectedFont] = useState(creator?.websiteTheme?.font || 'Geist');
  const [saving, setSaving] = useState(false);

  const activeTheme = THEME_COLORS.find((c) => c.id === selectedColor) || THEME_COLORS[0];
  const displayName =
    creator?.firstName && creator?.lastName
      ? `${creator.firstName} ${creator.lastName}`
      : 'Maya Chen';
  const slug = creator?.username || 'aanya';

  const finishOnboarding = async (skip = false) => {
    setSaving(true);
    try {
      const res = await api.updateWebsite({
        color: selectedColor,
        font: selectedFont,
        completeOnboarding: true,
      });
      setCreator(res.creator);
    } catch {
      // allow navigation even if unauthenticated preview
    } finally {
      setSaving(false);
      navigate('/bookings', { state: { skippedCustomizer: skip } });
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#ffffff',
        padding: '36px 40px 48px',
      }}
    >
      <div style={{ maxWidth: 1240, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <h1 style={{ fontSize: 28, fontWeight: 700, margin: '0 0 8px', color: '#18171d' }}>
            Here&apos;s your website
          </h1>
          <p style={{ fontSize: 14, color: '#5f5f69', margin: 0 }}>
            Preview and customize the look — you can always change this later.
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1.65fr 1fr',
            gap: 28,
            alignItems: 'start',
          }}
        >
          {/* Left: Live Browser Preview (Page 11) */}
          <div
            style={{
              border: '1px solid #e2e0e6',
              borderRadius: 16,
              overflow: 'hidden',
              background: '#ffffff',
              boxShadow: '0 10px 30px rgba(24,23,29,0.06)',
              fontFamily: `'${selectedFont}', 'Inter', sans-serif`,
            }}
          >
            {/* Browser Chrome */}
            <div
              style={{
                height: 44,
                background: '#f5f4f7',
                borderBottom: '1px solid #e2e0e6',
                padding: '0 16px',
                display: 'flex',
                alignItems: 'center',
                gap: 14,
              }}
            >
              <div style={{ display: 'flex', gap: 6 }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#d4d3d9' }} />
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#d4d3d9' }} />
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#d4d3d9' }} />
              </div>
              <div
                style={{
                  background: '#ffffff',
                  border: '1px solid #e2e0e6',
                  borderRadius: 6,
                  padding: '4px 12px',
                  fontSize: 12,
                  color: '#5f5f69',
                  minWidth: 160,
                }}
              >
                creators.app/{slug}
              </div>
            </div>

            {/* Inner Site Topbar */}
            <div
              style={{
                padding: '12px 24px',
                borderBottom: '1px solid #f0eff3',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: 12,
              }}
            >
              <div style={{ display: 'flex', gap: 18, fontWeight: 600 }}>
                <span style={{ borderBottom: `2px solid ${activeTheme.hex}`, paddingBottom: 4 }}>
                  Home
                </span>
                <span style={{ color: '#6c6c77', fontWeight: 500 }}>Exclusive</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontWeight: 600, color: '#18171d' }}>Log In</span>
                <span
                  style={{
                    background: activeTheme.hex,
                    color: '#ffffff',
                    padding: '5px 12px',
                    borderRadius: 6,
                    fontWeight: 600,
                  }}
                >
                  Join
                </span>
                <Send size={13} color="#5f5f69" />
              </div>
            </div>

            {/* 3-Column Preview Content */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '215px 1fr 205px',
                gap: 18,
                padding: '18px 22px 24px',
                background: '#fafafc',
              }}
            >
              {/* Profile Left Rail */}
              <div>
                <div
                  style={{
                    height: 180,
                    borderRadius: 12,
                    background: 'linear-gradient(160deg, #b8c2c8 0%, #5e6a73 50%, #272d33 100%)',
                    position: 'relative',
                    marginBottom: 34,
                  }}
                >
                  <div
                    style={{
                      width: 62,
                      height: 62,
                      borderRadius: '50%',
                      border: '3px solid #ffffff',
                      background: creator?.avatarUrl
                        ? `url(${creator.avatarUrl}) center/cover`
                        : 'linear-gradient(135deg, #2d253b, #6f5b95)',
                      position: 'absolute',
                      bottom: -26,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#fff',
                      fontWeight: 700,
                    }}
                  >
                    {!creator?.avatarUrl && displayName[0]}
                  </div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: '#18171d' }}>
                    {displayName}
                  </div>
                  <p style={{ fontSize: 10.5, lineHeight: 1.45, color: '#5f5f69', margin: '6px 0 12px' }}>
                    Yoga teacher &amp; wellness coach · slow living advocate. Sharing what&apos;s
                    helping me build a life that feels good, one mindful step at a time{' '}
                    <strong style={{ color: '#18171d' }}>see more</strong>
                  </p>
                  <div style={{ display: 'flex', gap: 6, marginBottom: 14 }}>
                    <button
                      type="button"
                      style={{
                        flex: 1,
                        background: activeTheme.hex,
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: 7,
                        padding: '7px 8px',
                        fontSize: 11,
                        fontWeight: 600,
                      }}
                    >
                      Send Enquiry
                    </button>
                    <button
                      type="button"
                      style={{
                        background: '#ffffff',
                        border: '1px solid #e2e0e6',
                        borderRadius: 7,
                        padding: '7px 9px',
                        fontSize: 11,
                        fontWeight: 500,
                      }}
                    >
                      Connect ⌄
                    </button>
                  </div>
                </div>

                <div style={{ fontSize: 11, fontWeight: 600, color: '#353241', marginBottom: 8 }}>
                  Highlights
                </div>
                <div style={{ display: 'flex', gap: 8, overflow: 'hidden' }}>
                  {['Yoga', 'Recipes', 'Studio', 'Q&A'].map((h) => (
                    <div key={h} style={{ textAlign: 'center' }}>
                      <div
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: '50%',
                          background: '#e6e5ea',
                          marginBottom: 4,
                        }}
                      />
                      <span style={{ fontSize: 9.5, color: '#5f5f69' }}>{h}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Center Feed */}
              <div>
                <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
                  {['All', 'Members Only', 'Public'].map((tab, idx) => (
                    <span
                      key={tab}
                      style={{
                        padding: '4px 10px',
                        borderRadius: 999,
                        fontSize: 10.5,
                        fontWeight: 600,
                        background: idx === 0 ? '#18171d' : '#ffffff',
                        color: idx === 0 ? '#ffffff' : '#5f5f69',
                        border: idx === 0 ? 'none' : '1px solid #e2e0e6',
                      }}
                    >
                      {tab}
                    </span>
                  ))}
                </div>
                <div style={{ fontSize: 11, fontWeight: 700, marginBottom: 6 }}>Recent</div>
                <div style={{ fontSize: 10, color: '#6c6c77', marginBottom: 8 }}>
                  Pinned · 1h ago
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1.5fr 1fr',
                    gap: 6,
                    marginBottom: 8,
                  }}
                >
                  <div
                    style={{
                      height: 150,
                      borderRadius: 8,
                      background: '#d5d5da',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <ImageIcon size={18} color="#75757f" />
                  </div>
                  <div style={{ display: 'grid', gridTemplateRows: '1fr 1fr', gap: 6 }}>
                    <div
                      style={{
                        borderRadius: 8,
                        background: '#d5d5da',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <ImageIcon size={14} color="#75757f" />
                    </div>
                    <div
                      style={{
                        borderRadius: 8,
                        background: '#52525b',
                        color: '#ffffff',
                        fontSize: 13,
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      +3
                    </div>
                  </div>
                </div>

                <div style={{ fontSize: 10.5, fontWeight: 500, marginBottom: 12 }}>
                  Sunday market haul + what&apos;s in my studio bag this week
                </div>

                <div style={{ fontSize: 10.5, lineHeight: 1.45, color: '#353241', marginBottom: 10 }}>
                  Three things I wish someone told me before my first year of teaching yoga: your body
                  will not look like your students&apos; bodies, rest is a practice not a reward...
                </div>

                <div
                  style={{
                    background: '#ffffff',
                    border: '1px solid #e2e0e6',
                    borderRadius: 10,
                    padding: 10,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, marginBottom: 6 }}>
                    <span style={{ fontWeight: 600 }}>Which workout style should I cover next week?</span>
                    <span style={{ color: '#8a8a96' }}>2d ago</span>
                  </div>
                  <div
                    style={{
                      background: '#f2f0ff',
                      borderRadius: 6,
                      padding: '5px 8px',
                      fontSize: 10,
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: 4,
                      borderLeft: `3px solid ${activeTheme.hex}`,
                    }}
                  >
                    <span>HIIT</span>
                    <strong>62%</strong>
                  </div>
                  <div
                    style={{
                      background: '#f5f6f9',
                      borderRadius: 6,
                      padding: '5px 8px',
                      fontSize: 10,
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>Yoga Flow</span>
                    <span>38%</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Live Event + Subscriptions */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div
                  style={{
                    borderRadius: 12,
                    padding: 14,
                    background: activeTheme.gradient,
                    color: '#ffffff',
                  }}
                >
                  <div style={{ fontSize: 8.5, letterSpacing: '0.08em', opacity: 0.85, marginBottom: 10 }}>
                    • UPCOMING EVENT
                  </div>
                  <div style={{ fontSize: 12.5, fontWeight: 700, lineHeight: 1.3, marginBottom: 4 }}>
                    Live Q&amp;A: Building a Slow Morning Routine
                  </div>
                  <div style={{ fontSize: 10, opacity: 0.85, marginBottom: 10 }}>
                    Sun, Aug 24 · 7:00 PM
                  </div>
                  <span
                    style={{
                      display: 'inline-block',
                      background: '#ffffff',
                      color: '#18171d',
                      borderRadius: 6,
                      padding: '4px 10px',
                      fontSize: 10,
                      fontWeight: 600,
                    }}
                  >
                    Set Reminder
                  </span>
                </div>

                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 8,
                    }}
                  >
                    <span style={{ fontSize: 11, fontWeight: 700 }}>Subscriptions</span>
                    <span style={{ fontSize: 10, color: '#6c6c77' }}>View all ›</span>
                  </div>

                  {[
                    { title: 'Community', price: '₹199', desc: 'Community posts & Lives' },
                    { title: 'Inner Circle', price: '₹599', desc: 'Everything + 1:1 access' },
                  ].map((tier) => (
                    <div
                      key={tier.title}
                      style={{
                        background: '#ffffff',
                        border: '1px solid #e2e0e6',
                        borderRadius: 10,
                        padding: 10,
                        marginBottom: 8,
                      }}
                    >
                      <div style={{ fontSize: 10.5, fontWeight: 600 }}>{tier.title}</div>
                      <div style={{ fontSize: 15, fontWeight: 700, margin: '2px 0' }}>
                        {tier.price} <span style={{ fontSize: 10, fontWeight: 400, color: '#6c6c77' }}>/mo</span>
                      </div>
                      <div style={{ fontSize: 9.5, color: '#6c6c77', marginBottom: 8 }}>{tier.desc}</div>
                      <button
                        type="button"
                        style={{
                          width: '100%',
                          background: activeTheme.hex,
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: 6,
                          padding: '6px 0',
                          fontSize: 10.5,
                          fontWeight: 600,
                        }}
                      >
                        Subscribe
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel: Make it yours (Page 11) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div
              style={{
                border: '1px solid #e2e0e6',
                borderRadius: 14,
                padding: 24,
                background: '#ffffff',
              }}
            >
              <h2 style={{ fontSize: 18, fontWeight: 700, margin: '0 0 6px', color: '#18171d' }}>
                Make it yours
              </h2>
              <p style={{ fontSize: 13, color: '#5f5f69', margin: '0 0 18px' }}>
                Pick a look for your site. You can change this anytime.
              </p>

              <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 10, color: '#353241' }}>
                Color
              </div>
              <div style={{ display: 'flex', gap: 18, marginBottom: 22 }}>
                {THEME_COLORS.map((c) => {
                  const active = c.id === selectedColor;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedColor(c.id)}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <span
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: '50%',
                          padding: 2,
                          border: active ? `2px solid ${c.hex}` : '2px solid transparent',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <span
                          style={{
                            width: 30,
                            height: 30,
                            borderRadius: '50%',
                            background: c.hex,
                            display: 'block',
                          }}
                        />
                      </span>
                      <span
                        style={{
                          fontSize: 11.5,
                          color: active ? '#18171d' : '#6c6c77',
                          fontWeight: active ? 600 : 400,
                        }}
                      >
                        {c.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 10, color: '#353241' }}>
                Font
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                {THEME_FONTS.map((f) => {
                  const active = f.id === selectedFont;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setSelectedFont(f.id)}
                      style={{
                        textAlign: 'left',
                        padding: '11px 14px',
                        borderRadius: 10,
                        background: active ? '#ffffff' : '#f1f0ec',
                        border: active ? '1.5px solid #18171d' : '1.5px solid transparent',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        fontFamily: `'${f.id}', sans-serif`,
                        fontSize: 14,
                        fontWeight: active ? 600 : 500,
                        color: '#18171d',
                      }}
                    >
                      <span style={{ color: '#5f5f69', fontSize: 14 }}>Aa</span>
                      <span>{f.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              style={{
                border: '1px solid #e2e0e6',
                borderRadius: 14,
                padding: '18px 22px',
                background: '#ffffff',
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
                fontSize: 13.5,
                color: '#353241',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <ImageIcon size={16} color="#5f5f69" />
                <span>Post exclusive content for your subscribers</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <CreditCard size={16} color="#5f5f69" />
                <span>Sell memberships &amp; one-off unlocks</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Link2 size={16} color="#5f5f69" />
                <span>Replace every other bio link with this one</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom CTAs */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 22 }}>
          <button
            type="button"
            disabled={saving}
            onClick={() => finishOnboarding(false)}
            style={{
              background: activeTheme.hex,
              color: '#ffffff',
              border: 'none',
              borderRadius: 10,
              padding: '13px 26px',
              fontSize: 14,
              fontWeight: 600,
            }}
          >
            {saving ? 'Saving...' : 'Complete Building the Website'}
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => finishOnboarding(true)}
            className="btn-outline"
            style={{ padding: '13px 22px', fontSize: 14 }}
          >
            Skip to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
