import React from 'react';

export default function LandingBackdrop({ blurred = false, onOpenAuth }) {
  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#ffffff',
        filter: blurred ? 'blur(10px)' : 'none',
        opacity: blurred ? 0.62 : 1,
        pointerEvents: blurred ? 'none' : 'auto',
        userSelect: blurred ? 'none' : 'auto',
        transition: 'filter 0.2s ease, opacity 0.2s ease',
      }}
    >
      {/* Top Navbar (Page 1) */}
      <header
        style={{
          height: 68,
          borderBottom: '1px solid #f0eff3',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 32px',
          maxWidth: 1440,
          margin: '0 auto',
        }}
      >
        <div
          style={{
            width: 108,
            height: 28,
            borderRadius: 4,
            background: '#bfbfbf',
          }}
        />
        <nav style={{ display: 'flex', gap: 36, color: '#737373', fontSize: 14, fontWeight: 500 }}>
          <span>Nav 1</span>
          <span>Nav 2</span>
          <span>Nav 3</span>
          <span>Nav 4</span>
        </nav>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <button
            type="button"
            onClick={() => onOpenAuth && onOpenAuth('signin')}
            style={{
              background: 'none',
              border: 'none',
              fontSize: 14,
              fontWeight: 500,
              color: '#18171d',
              padding: '8px 10px',
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => onOpenAuth && onOpenAuth('signup')}
            className="btn-dark"
            style={{ borderRadius: 8, padding: '10px 18px', fontSize: 13 }}
          >
            Join as a Creator
          </button>
        </div>
      </header>

      {/* Hero Section (Page 1) */}
      <main
        style={{
          maxWidth: 1040,
          margin: '0 auto',
          padding: '86px 24px 72px',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontSize: 11,
            letterSpacing: '0.14em',
            color: '#8c8c8c',
            fontWeight: 600,
            marginBottom: 18,
            textTransform: 'uppercase',
          }}
        >
          PLACEHOLDER EYEBROW TEXT
        </div>
        <h1
          style={{
            fontSize: 52,
            lineHeight: 1.12,
            fontWeight: 700,
            color: '#2b2b2e',
            margin: '0 auto 20px',
            maxWidth: 660,
            letterSpacing: '-0.02em',
          }}
        >
          Lo-Fi Dummy Headline Goes Here
        </h1>
        <p
          style={{
            fontSize: 17,
            lineHeight: 1.6,
            color: '#737373',
            maxWidth: 520,
            margin: '0 auto 30px',
          }}
        >
          Placeholder supporting copy for the dummy landing page. This text stands in for real
          messaging until content is finalized.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 14, marginBottom: 56 }}>
          <button
            type="button"
            onClick={() => onOpenAuth && onOpenAuth('signup')}
            style={{
              background: '#4d4d4d',
              color: '#ffffff',
              border: '1px solid #4d4d4d',
              borderRadius: 8,
              padding: '12px 26px',
              fontSize: 14,
              fontWeight: 500,
            }}
          >
            Get Started
          </button>
          <button
            type="button"
            onClick={() => onOpenAuth && onOpenAuth('signin')}
            style={{
              background: '#ffffff',
              color: '#4d4d4d',
              border: '1px solid #d9d9d9',
              borderRadius: 8,
              padding: '12px 26px',
              fontSize: 14,
              fontWeight: 500,
            }}
          >
            Learn More
          </button>
        </div>

        <div
          style={{
            width: '100%',
            height: 440,
            background: '#d9d9d9',
            borderRadius: 6,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#737373',
            fontSize: 13,
            fontWeight: 500,
            letterSpacing: '0.06em',
          }}
        >
          IMAGE PLACEHOLDER
        </div>
      </main>
    </div>
  );
}
