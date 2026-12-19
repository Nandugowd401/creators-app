import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Eye,
  EyeOff,
  Mail,
  Plus,
  Smartphone,
  User,
} from 'lucide-react';
import LandingBackdrop from './LandingBackdrop';
import { PhotoCropModal, UploadFailedModal } from './PhotoCropModal';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const inputBoxStyle = (hasError) => ({
  width: '100%',
  height: 44,
  borderRadius: 10,
  border: `1.5px solid ${hasError ? '#e5484d' : '#e2e0e6'}`,
  padding: '0 14px',
  fontSize: 14,
  color: '#18171d',
  background: '#ffffff',
  outline: 'none',
});

function InlineError({ message }) {
  if (!message) return null;
  return (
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
      <span>{message}</span>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.25 0-6-2.19-6.98-5.14H1.01v3.14C3.05 21.2 7.2 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.02 14.03A7.2 7.2 0 0 1 4.64 12c0-.71.13-1.4.38-2.03V6.83H1.01A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.01 5.17l4.01-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.79 0 3.41.62 4.68 1.82l3.51-3.51C18.07 1.19 15.3 0 12 0 7.2 0 3.05 2.8 1.01 6.83l4.01 3.14c.98-2.95 3.73-5.22 6.98-5.22Z"
      />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="#18171d">
      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01ZM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25Z" />
    </svg>
  );
}

export default function AuthFlowPage({ initialStep = 'method' }) {
  const navigate = useNavigate();
  const { creator, signInWithSession, setCreator } = useAuth();

  // Steps: 'method' | 'login-password' | 'create-password' | 'forgot-password' | 'check-inbox' | 'otp' | 'profile'
  const [step, setStep] = useState(initialStep);
  const [authMode, setAuthMode] = useState('email'); // 'email' | 'mobile'
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const otpRefs = useRef([]);
  const [resendSeconds, setResendSeconds] = useState(30);

  // Profile fields (Pages 7-10, 20-22, 26)
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [pendingCropImg, setPendingCropImg] = useState(null);
  const [showUploadFailed, setShowUploadFailed] = useState(false);
  const [usernameSuggestions, setUsernameSuggestions] = useState([]);
  const fileInputRef = useRef(null);

  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [testCode, setTestCode] = useState(''); // only set when OTP_TEST_MODE is on and SMS wasn't delivered
  const [avatarError, setAvatarError] = useState('');
  const [usernameError, setUsernameError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialStep === 'profile' && creator) {
      setFirstName(creator.firstName || '');
      setLastName(creator.lastName || '');
      setUsername(creator.username || '');
      setAvatarUrl(creator.avatarUrl || '');
    }
  }, [initialStep, creator]);

  useEffect(() => {
    setNotice('');
  }, [step]);

  useEffect(() => {
    if (step !== 'otp' || resendSeconds <= 0) return;
    const t = setTimeout(() => setResendSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [step, resendSeconds]);

  const handleIdentifierSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (authMode === 'email') {
        const res = await api.checkIdentifier('email', email);
        setPassword('');
        setStep(res.exists ? 'login-password' : 'create-password');
      } else {
        const res = await api.checkIdentifier('phone', phone);
        if (res.phone) setPhone(res.phone);
        setTestCode(res.testCode || '');
        setOtpDigits(['', '', '', '', '', '']);
        setResendSeconds(30);
        setStep('otp');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.login(email, password);
      signInWithSession(res.token, res.creator);
      if (!res.creator.username) {
        setStep('profile');
      } else if (!res.creator.hasCompletedOnboarding) {
        navigate('/onboarding/website');
      } else {
        navigate('/bookings');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.register(email, password);
      signInWithSession(res.token, res.creator);
      setStep('profile');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.forgotPassword(email);
      setStep('check-inbox');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    setError('');
    setNotice('');
    try {
      const res = await api.sendOtp(phone);
      setTestCode(res.testCode || '');
      setOtpDigits(['', '', '', '', '', '']);
      setResendSeconds(30);
      setNotice('A new code has been sent.');
      otpRefs.current[0]?.focus();
    } catch (err) {
      setError(err.message);
      if (err.data?.retryAfter) setResendSeconds(err.data.retryAfter);
    }
  };

  const handleResendResetLink = async () => {
    setError('');
    setNotice('');
    setSubmitting(true);
    try {
      await api.forgotPassword(email);
      setNotice('We sent you a fresh link.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleOtpChange = (index, val) => {
    const cleaned = val.replace(/\D/g, '');
    if (!cleaned && val !== '') return;
    setError('');
    if (cleaned.length > 1) {
      const chars = cleaned.slice(0, 6).split('');
      const next = ['', '', '', '', '', ''];
      chars.forEach((c, i) => {
        next[i] = c;
      });
      setOtpDigits(next);
      otpRefs.current[Math.min(chars.length, 5)]?.focus();
      return;
    }
    const next = [...otpDigits];
    next[index] = cleaned;
    setOtpDigits(next);
    if (cleaned && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    const code = otpDigits.join('');
    if (code.length < 6) {
      setError("That code didn't match. Try again.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.verifyOtp(phone, code);
      signInWithSession(res.token, res.creator);
      if (res.isNew || !res.creator.username) {
        setStep('profile');
      } else {
        navigate('/bookings');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleOAuth = async (provider) => {
    setError('');
    setSubmitting(true);
    try {
      const res = await api.oauthLogin(provider);
      signInWithSession(res.token, res.creator);
      if (res.isNew || !res.creator.hasCompletedOnboarding) {
        navigate('/onboarding/website');
      } else {
        navigate('/bookings');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setAvatarError('');

    if (file.size > 5 * 1024 * 1024) {
      setAvatarError('This file is too large. Please use a PNG or JPG under 5MB.');
      return;
    }
    if (!['image/png', 'image/jpeg', 'image/jpg'].includes(file.type)) {
      setAvatarError('This file is too large. Please use a PNG or JPG under 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setPendingCropImg(reader.result);
    };
    reader.onerror = () => {
      setShowUploadFailed(true);
    };
    reader.readAsDataURL(file);
  };

  const handleUsernameBlurOrCheck = async (val) => {
    setUsernameError('');
    setUsernameSuggestions([]);
    if (!val.trim()) return;
    try {
      const res = await api.checkUsername(val, creator?.id);
      if (!res.available) {
        setUsernameError('This username is already taken.');
        setUsernameSuggestions(res.suggestions || ['aanya.kapoor', 'aanya_k', 'itsaanya']);
      }
    } catch {
      // ignore check error
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setAvatarError('');
    setUsernameError('');
    setError('');

    if (!avatarUrl) {
      setAvatarError('A profile photo is required');
      return;
    }
    if (!firstName.trim() || !lastName.trim() || !username.trim()) {
      setError('Please complete your name and username.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.updateProfile({
        firstName,
        lastName,
        username,
        avatarUrl,
      });
      setCreator(res.creator);
      navigate('/onboarding/website');
    } catch (err) {
      if (err.data?.field === 'avatar') {
        setAvatarError(err.message);
      } else if (err.data?.field === 'username') {
        setUsernameError(err.message);
        setUsernameSuggestions(err.data.suggestions || ['aanya.kapoor', 'aanya_k', 'itsaanya']);
      } else {
        setError(err.message);
      }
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
        <div
          className="modal-card"
          style={{
            width: 440,
            padding: '34px 34px 30px',
            borderRadius: 18,
          }}
        >
          {/* STEP: METHOD SELECTION (Pages 2, 4, 16, 17, 27) */}
          {step === 'method' && (
            <form onSubmit={handleIdentifierSubmit}>
              <div style={{ textAlign: 'center', marginBottom: 24 }}>
                <div
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: '50%',
                    margin: '0 auto 16px',
                    backgroundImage:
                      'repeating-conic-gradient(#ececef 0% 25%, #f7f7f9 0% 50%)',
                    backgroundSize: '10px 10px',
                    border: '1px solid #ececef',
                  }}
                />
                <h1
                  style={{
                    fontSize: 21,
                    fontWeight: 700,
                    margin: '0 0 6px',
                    color: '#18171d',
                    letterSpacing: '-0.015em',
                  }}
                >
                  Welcome to Creators.app
                </h1>
                <p style={{ fontSize: 13.5, color: '#5f5f69', margin: 0 }}>
                  Please sign in or sign up below.
                </p>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 8,
                }}
              >
                <label style={{ fontSize: 13, fontWeight: 600, color: '#18171d' }}>
                  {authMode === 'email' ? 'Email' : 'Mobile number'}
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setAuthMode(authMode === 'email' ? 'mobile' : 'email');
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    fontSize: 12.5,
                    fontWeight: 500,
                    color: '#5f5f69',
                  }}
                >
                  {authMode === 'email' ? (
                    <>
                      <Smartphone size={13} />
                      <span>Use Mobile Number</span>
                    </>
                  ) : (
                    <>
                      <Mail size={13} />
                      <span>Use Email</span>
                    </>
                  )}
                </button>
              </div>

              {authMode === 'email' ? (
                <input
                  type="text"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="you@email.com"
                  style={inputBoxStyle(Boolean(error))}
                  autoFocus
                />
              ) : (
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="+91 00000 00000"
                  style={inputBoxStyle(Boolean(error))}
                  autoFocus
                />
              )}

              <InlineError message={error} />

              <button
                type="submit"
                disabled={
                  submitting ||
                  (authMode === 'email' ? !email.trim() : !phone.trim())
                }
                className="btn-dark"
                style={{ width: '100%', height: 44, marginTop: 14 }}
              >
                {authMode === 'email' ? 'Continue with Email' : 'Send Code'}
              </button>

              <div
                style={{
                  height: 1,
                  background: '#ecebf0',
                  margin: '20px 0',
                }}
              />

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <button
                  type="button"
                  onClick={() => handleOAuth('google')}
                  className="btn-outline"
                  style={{ width: '100%', height: 42, fontWeight: 500 }}
                >
                  <GoogleIcon />
                  <span>Sign in with Google</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleOAuth('apple')}
                  className="btn-outline"
                  style={{ width: '100%', height: 42, fontWeight: 500 }}
                >
                  <AppleIcon />
                  <span>Sign in with Apple</span>
                </button>
              </div>

              <div
                style={{
                  marginTop: 16,
                  padding: '8px 10px',
                  borderRadius: 8,
                  background: '#f7f7f9',
                  fontSize: 11.5,
                  color: '#6c6c77',
                  textAlign: 'center',
                }}
              >
                Demo login: <strong>aanya@example.com</strong> / <strong>Password@123</strong>
              </div>
            </form>
          )}

          {/* STEP: ENTER PASSWORD (Pages 5, 6, 24) */}
          {step === 'login-password' && (
            <form onSubmit={handleLoginSubmit}>
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setStep('method');
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  marginBottom: 16,
                  color: '#353241',
                  display: 'inline-flex',
                }}
                aria-label="Back"
              >
                <ArrowLeft size={18} />
              </button>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: '#f2f0ec',
                  borderRadius: 10,
                  padding: '11px 14px',
                  marginBottom: 20,
                  fontSize: 13.5,
                }}
              >
                <span style={{ color: '#18171d', fontWeight: 500 }}>{email}</span>
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setStep('method');
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontWeight: 600,
                    fontSize: 13,
                    color: '#18171d',
                  }}
                >
                  Edit
                </button>
              </div>

              <h2 style={{ fontSize: 19, fontWeight: 700, margin: '0 0 6px', color: '#18171d' }}>
                Enter your password
              </h2>
              <p style={{ fontSize: 13.5, color: '#5f5f69', margin: '0 0 18px' }}>
                Welcome back! Enter your password to continue.
              </p>

              <div style={{ position: 'relative' }}>
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Enter your password"
                  style={{ ...inputBoxStyle(Boolean(error)), paddingRight: 40 }}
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

              <InlineError message={error} />

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setStep('forgot-password');
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: 13,
                    fontWeight: 600,
                    color: '#18171d',
                    padding: 0,
                  }}
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={submitting || !password}
                className="btn-dark"
                style={{ width: '100%', height: 44, marginTop: 16 }}
              >
                {submitting ? 'Logging in...' : 'Log In'}
              </button>
            </form>
          )}

          {/* STEP: CREATE PASSWORD (Pages 12, 13, 23) */}
          {step === 'create-password' && (
            <form onSubmit={handleRegisterSubmit}>
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setStep('method');
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  marginBottom: 16,
                  color: '#353241',
                  display: 'inline-flex',
                }}
                aria-label="Back"
              >
                <ArrowLeft size={18} />
              </button>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: '#f2f0ec',
                  borderRadius: 10,
                  padding: '11px 14px',
                  marginBottom: 20,
                  fontSize: 13.5,
                }}
              >
                <span style={{ color: '#18171d', fontWeight: 500 }}>{email}</span>
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setStep('method');
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontWeight: 600,
                    fontSize: 13,
                    color: '#18171d',
                  }}
                >
                  Edit
                </button>
              </div>

              <h2 style={{ fontSize: 19, fontWeight: 700, margin: '0 0 6px', color: '#18171d' }}>
                Create a password
              </h2>
              <p style={{ fontSize: 13.5, color: '#5f5f69', margin: '0 0 18px' }}>
                You&apos;re creating a new Creators.app account.
              </p>

              <div style={{ position: 'relative' }}>
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Create a password"
                  style={{ ...inputBoxStyle(Boolean(error)), paddingRight: 40 }}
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

              {error ? (
                <InlineError message={error} />
              ) : (
                <p style={{ fontSize: 12, color: '#6c6c77', margin: '8px 0 0' }}>
                  Use 8+ characters with a mix of letters, numbers &amp; symbols.
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || !password}
                className="btn-dark"
                style={{ width: '100%', height: 44, marginTop: 18 }}
              >
                {submitting ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>
          )}

          {/* STEP: RESET PASSWORD (Page 15) */}
          {step === 'forgot-password' && (
            <form onSubmit={handleForgotSubmit}>
              <button
                type="button"
                onClick={() => setStep('login-password')}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  marginBottom: 16,
                  color: '#353241',
                  display: 'inline-flex',
                }}
              >
                <ArrowLeft size={18} />
              </button>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: '#f2f0ec',
                  borderRadius: 10,
                  padding: '11px 14px',
                  marginBottom: 20,
                  fontSize: 13.5,
                }}
              >
                <span style={{ color: '#18171d', fontWeight: 500 }}>{email}</span>
                <button
                  type="button"
                  onClick={() => setStep('method')}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontWeight: 600,
                    fontSize: 13,
                    color: '#18171d',
                  }}
                >
                  Edit
                </button>
              </div>

              <h2 style={{ fontSize: 19, fontWeight: 700, margin: '0 0 6px', color: '#18171d' }}>
                Reset your password
              </h2>
              <p style={{ fontSize: 13.5, color: '#5f5f69', margin: '0 0 20px' }}>
                We&apos;ll send a reset link to the email above.
              </p>

              <InlineError message={error} />

              <button
                type="submit"
                disabled={submitting}
                className="btn-dark"
                style={{ width: '100%', height: 44, marginTop: error ? 14 : 0 }}
              >
                {submitting ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>
          )}

          {/* STEP: CHECK INBOX (Page 14) */}
          {step === 'check-inbox' && (
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: '#f2f0ec',
                  borderRadius: 10,
                  padding: '11px 14px',
                  marginBottom: 20,
                  fontSize: 13.5,
                }}
              >
                <span style={{ color: '#18171d', fontWeight: 500 }}>{email}</span>
                <button
                  type="button"
                  onClick={() => setStep('method')}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontWeight: 600,
                    fontSize: 13,
                    color: '#18171d',
                  }}
                >
                  Edit
                </button>
              </div>

              <h2 style={{ fontSize: 19, fontWeight: 700, margin: '0 0 6px', color: '#18171d' }}>
                Check your inbox
              </h2>
              <p style={{ fontSize: 13.5, color: '#5f5f69', margin: '0 0 22px', lineHeight: 1.5 }}>
                We&apos;ve sent a password reset link to <strong style={{ color: '#18171d' }}>{email}</strong>.
              </p>

              <button
                type="button"
                onClick={() => setStep('login-password')}
                className="btn-dark"
                style={{ width: '100%', height: 44 }}
              >
                Back to Log In
              </button>

              <div style={{ textAlign: 'center', marginTop: 14, fontSize: 12.5, color: '#5f5f69' }}>
                Didn&apos;t get it?{' '}
                <button
                  type="button"
                  onClick={handleResendResetLink}
                  disabled={submitting}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    fontWeight: 600,
                    color: '#18171d',
                  }}
                >
                  {submitting ? 'Sending...' : 'Resend link'}
                </button>
              </div>
              {notice && (
                <div style={{ textAlign: 'center', marginTop: 8, fontSize: 12.5, color: '#1f8a4c' }}>{notice}</div>
              )}
              <InlineError message={error} />
            </div>
          )}

          {/* STEP: OTP VERIFICATION (Pages 18, 19, 25) */}
          {step === 'otp' && (
            <form onSubmit={handleVerifyOtp}>
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setStep('method');
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  marginBottom: 16,
                  color: '#353241',
                  display: 'inline-flex',
                }}
              >
                <ArrowLeft size={18} />
              </button>

              <h2 style={{ fontSize: 19, fontWeight: 700, margin: '0 0 6px', color: '#18171d' }}>
                Enter verification code
              </h2>
              <p style={{ fontSize: 13.5, color: '#5f5f69', margin: testCode ? '0 0 12px' : '0 0 22px' }}>
                {testCode ? 'Enter the 6-digit code for' : 'We sent a 6-digit code to'} {phone}.
              </p>

              {testCode && (
                <div
                  style={{
                    marginBottom: 18,
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: '#fff8e6',
                    border: '1px solid #f3d27a',
                    fontSize: 12.5,
                    color: '#6b4e00',
                    lineHeight: 1.45,
                  }}
                >
                  <strong>Test mode:</strong> SMS could not be delivered to this number. Your code is{' '}
                  <strong style={{ letterSpacing: '0.12em', color: '#18171d' }}>{testCode}</strong>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => (otpRefs.current[idx] = el)}
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    style={{
                      width: 50,
                      height: 54,
                      borderRadius: 10,
                      border: `1.5px solid ${error ? '#e5484d' : digit ? '#18171d' : '#e2e0e6'}`,
                      textAlign: 'center',
                      fontSize: 20,
                      fontWeight: 600,
                      color: '#18171d',
                      outline: 'none',
                    }}
                    autoFocus={idx === 0}
                  />
                ))}
              </div>

              <InlineError message={error} />
              {notice && !error && (
                <div style={{ marginTop: 8, fontSize: 12.5, color: '#1f8a4c' }}>{notice}</div>
              )}

              <div style={{ textAlign: 'center', marginTop: 18, fontSize: 12.5, color: '#6c6c77' }}>
                Didn&apos;t get a code?{' '}
                {resendSeconds > 0 ? (
                  <span style={{ color: '#18171d', fontWeight: 500 }}>
                    Resend in 00:{String(resendSeconds).padStart(2, '0')}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      fontWeight: 600,
                      color: '#18171d',
                    }}
                  >
                    Resend code
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting || otpDigits.some((d) => !d)}
                className="btn-dark"
                style={{ width: '100%', height: 44, marginTop: 18 }}
              >
                Verify
              </button>
            </form>
          )}

          {/* STEP: COMPLETE YOUR PROFILE (Pages 7, 8, 9, 10, 20, 21, 22, 26) */}
          {step === 'profile' && (
            <form onSubmit={handleProfileSubmit}>
              <div style={{ textAlign: 'center', marginBottom: 20 }}>
                <h1 style={{ fontSize: 21, fontWeight: 700, margin: '0 0 6px', color: '#18171d' }}>
                  Complete your profile
                </h1>
                <p style={{ fontSize: 13.5, color: '#5f5f69', margin: 0 }}>
                  This is how fans will see you.
                </p>
              </div>

              <div style={{ textAlign: 'center', marginBottom: 20 }}>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/jpg"
                  style={{ display: 'none' }}
                  onChange={handleFileSelect}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    position: 'relative',
                    width: 78,
                    height: 78,
                    borderRadius: '50%',
                    border: `2px solid ${avatarError ? '#e5484d' : 'transparent'}`,
                    background: '#dcdce0',
                    padding: 0,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'visible',
                  }}
                >
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt="Profile"
                      style={{
                        width: '100%',
                        height: '100%',
                        borderRadius: '50%',
                        objectFit: 'cover',
                      }}
                    />
                  ) : (
                    <User size={30} color="#6c6c77" />
                  )}
                  <span
                    style={{
                      position: 'absolute',
                      right: -2,
                      bottom: -2,
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      background: '#18171d',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '2px solid #ffffff',
                    }}
                  >
                    <Plus size={13} strokeWidth={2.5} />
                  </span>
                </button>

                {avatarUrl && (
                  <div style={{ marginTop: 8 }}>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      style={{
                        background: 'none',
                        border: 'none',
                        fontSize: 12.5,
                        fontWeight: 500,
                        color: '#5f5f69',
                      }}
                    >
                      Replace Photo
                    </button>
                  </div>
                )}

                {avatarError && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      color: '#d9383e',
                      fontSize: 12,
                      marginTop: 8,
                    }}
                  >
                    <AlertTriangle size={13} />
                    <span>{avatarError}</span>
                  </div>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
                <div>
                  <label
                    style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}
                  >
                    First Name
                  </label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="First name"
                    style={inputBoxStyle(false)}
                  />
                </div>
                <div>
                  <label
                    style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}
                  >
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Last name"
                    style={inputBoxStyle(false)}
                  />
                </div>
              </div>

              <div>
                <label
                  style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}
                >
                  Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => {
                    const v = e.target.value.toLowerCase().replace(/[^a-z0-9._]/g, '');
                    setUsername(v);
                    setUsernameError('');
                    setUsernameSuggestions([]);
                  }}
                  onBlur={() => handleUsernameBlurOrCheck(username)}
                  placeholder="Choose a username"
                  style={inputBoxStyle(Boolean(usernameError))}
                />
                <InlineError message={usernameError} />

                {usernameSuggestions.length > 0 && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 6,
                      marginTop: 8,
                      fontSize: 12,
                      color: '#6c6c77',
                    }}
                  >
                    <span>Try:</span>
                    {usernameSuggestions.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => {
                          setUsername(s);
                          setUsernameError('');
                          setUsernameSuggestions([]);
                        }}
                        style={{
                          background: '#f5f6f9',
                          border: '1px solid #e2e0e6',
                          borderRadius: 999,
                          padding: '3px 10px',
                          fontSize: 12,
                          fontWeight: 500,
                          color: '#18171d',
                        }}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}

                <div
                  style={{
                    textAlign: 'center',
                    marginTop: 10,
                    fontSize: 12.5,
                    color: '#8a8a96',
                  }}
                >
                  creators.app/{username || 'username'}
                </div>
              </div>

              <InlineError message={error} />

              <button
                type="submit"
                disabled={submitting}
                className="btn-dark"
                style={{ width: '100%', height: 44, marginTop: 18 }}
              >
                {submitting ? 'Saving...' : 'Continue'}
              </button>
            </form>
          )}
        </div>
      </div>

      {pendingCropImg && (
        <PhotoCropModal
          imageSrc={pendingCropImg}
          onCancel={() => setPendingCropImg(null)}
          onSave={(croppedDataUrl) => {
            setAvatarUrl(croppedDataUrl);
            setAvatarError('');
            setPendingCropImg(null);
          }}
        />
      )}

      {showUploadFailed && (
        <UploadFailedModal
          onCancel={() => setShowUploadFailed(false)}
          onRetry={() => {
            setShowUploadFailed(false);
            fileInputRef.current?.click();
          }}
        />
      )}
    </div>
  );
}
