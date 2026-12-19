import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LandingBackdrop from './components/auth/LandingBackdrop';
import AuthFlowPage from './components/auth/AuthFlowPage';
import ResetPasswordPage from './components/auth/ResetPasswordPage';
import WebsiteCustomizerPage from './components/auth/WebsiteCustomizerPage';
import BookingsPage from './components/bookings/BookingsPage';
import AvailabilityPage from './components/bookings/AvailabilityPage';
import PublicBookingPage from './components/bookings/PublicBookingPage';
import PlaceholderDashboardPage from './components/layout/PlaceholderDashboardPage';

function LandingRoute() {
  const navigate = useNavigate();
  return <LandingBackdrop onOpenAuth={() => navigate('/auth')} />;
}

function ProtectedRoute({ children }) {
  const { creator, loading } = useAuth();
  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#5f5f69' }}>
        Loading Creators.app...
      </div>
    );
  }
  if (!creator) {
    return <Navigate to="/auth" replace />;
  }
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingRoute />} />
          <Route path="/auth" element={<AuthFlowPage initialStep="method" />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/onboarding/profile" element={<AuthFlowPage initialStep="profile" />} />
          <Route
            path="/onboarding/website"
            element={
              <ProtectedRoute>
                <WebsiteCustomizerPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/bookings"
            element={
              <ProtectedRoute>
                <BookingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/bookings/availability"
            element={
              <ProtectedRoute>
                <AvailabilityPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/home"
            element={
              <ProtectedRoute>
                <PlaceholderDashboardPage title="Home" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/messages"
            element={
              <ProtectedRoute>
                <PlaceholderDashboardPage title="Messages" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/analytics"
            element={
              <ProtectedRoute>
                <PlaceholderDashboardPage title="Analytics" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/brands"
            element={
              <ProtectedRoute>
                <PlaceholderDashboardPage title="Brands & Work" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dm-automation"
            element={
              <ProtectedRoute>
                <PlaceholderDashboardPage title="DM Automation" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/scheduling"
            element={
              <ProtectedRoute>
                <PlaceholderDashboardPage title="Scheduling Posts" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/wallet"
            element={
              <ProtectedRoute>
                <PlaceholderDashboardPage title="Wallet & Earnings" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/learn"
            element={
              <ProtectedRoute>
                <PlaceholderDashboardPage title="Learn & Earn" />
              </ProtectedRoute>
            }
          />
          <Route path="/creator/:slug" element={<PublicBookingPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
