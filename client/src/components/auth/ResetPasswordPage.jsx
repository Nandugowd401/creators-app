import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import LandingBackdrop from './LandingBackdrop';
import { api } from '../../services/api';

const inputStyle = (hasError) => ({
  width: '100%',
  height: 44,
  borderRadius: 10,
  border: `1.5px solid ${hasError ? '#e5484d' : '#e2e0e6'}`,
  padding: '0 40px 0 14px',
  fontSize: 14,
  color: '#18171d',
  background: '#ffffff',
  outline: 'none',
});

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const email = params.get('email') || '';
  const linkValid = Boolean(token && email);

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState(linkValid ? '' : 'This reset link is invalid. Please request a new one.');
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await api.resetPassword(email, token, password);
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ position: 'relative', minHeight: '100vh', overflowX: 'hidden' }}>
      <LandingBackdrop blurred />
      <div
        style={{
          position: 'fixed',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 20,
          zIndex: 50,
        }}
      >
        <div className="modal-card" style={{ width: 440, padding: '34px 34px 30px', borderRadius: 18 }}>
          {done ? (
            <div style={{ textAlign: 'center' }}>
              <CheckCircle2 size={44} color="#1f8a4c" style={{ marginBottom: 12 }} />
              <h2 style={{ fontSize: 19, fontWeight: 700, margin: '0 0 6px', color: '#18171d' }}>
                Password updated
              </h2>
              <p style={{ fontSize: 13.5, color: '#5f5f69', margin: '0 0 22px' }}>
                Your password has been reset. You can now log in with your new password.
              </p>
              <button
                type="button"
                onClick={() => navigate('/auth')}
                className="btn-dark"
                style={{ width: '100%', height: 44 }}
              >
                Back to Log In
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              {email && (
                <div
                  style={{
                    background: '#f2f0ec',
                    borderRadius: 10,
                    padding: '11px 14px',
                    marginBottom: 20,
                    fontSize: 13.5,
                    color: '#18171d',
                    fontWeight: 500,
                  }}
                >
                  {email}
                </div>
              )}

              <h2 style={{ fontSize: 19, fontWeight: 700, margin: '0 0 6px', color: '#18171d' }}>
                Choose a new password
              </h2>
              <p style={{ fontSize: 13.5, color: '#5f5f69', margin: '0 0 18px' }}>
                Use 8+ characters with a mix of letters, numbers &amp; symbols.
              </p>

              <div style={{ position: 'relative', marginBottom: 12 }}>
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error && linkValid) setError('');
                  }}
                  placeholder="New password"
                  style={inputStyle(Boolean(error))}
                  disabled={!linkValid}
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  style={{
                    position: 'absolute',
                    right: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: '#5f5f69',
                    display: 'flex',
                    padding: 0,
                  }}
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              <input
                type={showPass ? 'text' : 'password'}
                value={confirm}
                onChange={(e) => {
                  setConfirm(e.target.value);
                  if (error && linkValid) setError('');
                }}
                placeholder="Confirm new password"
                style={inputStyle(Boolean(error))}
                disabled={!linkValid}
              />

              {error && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    color: '#d9383e',
                    fontSize: 12,
                    marginTop: 7,
                    fontWeight: 500,
                  }}
                >
                  <AlertTriangle size={13} style={{ flexShrink: 0 }} />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={!linkValid || submitting || !password || !confirm}
                className="btn-dark"
                style={{ width: '100%', height: 44, marginTop: 18 }}
              >
                {submitting ? 'Saving...' : 'Reset Password'}
              </button>

              <div style={{ textAlign: 'center', marginTop: 14 }}>
                <button
                  type="button"
                  onClick={() => navigate('/auth')}
                  style={{ background: 'none', border: 'none', padding: 0, fontSize: 12.5, fontWeight: 600, color: '#18171d' }}
                >
                  Back to Log In
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
