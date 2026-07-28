import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import PaymentPage from './pages/PaymentPage';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminPanelPage from './pages/AdminPanelPage';

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('course_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [adminToken, setAdminToken] = useState(() => sessionStorage.getItem('adminToken') || null);

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    localStorage.setItem('course_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('course_user');
  };

  const handleAdminLoginSuccess = (admin, token) => {
    setAdminToken(token);
    sessionStorage.setItem('adminToken', token);
  };

  const handleAdminLogout = () => {
    setAdminToken(null);
    sessionStorage.removeItem('adminToken');
  };

  // Re-fetch user status to check if admin approved user
  const handleRefreshStatus = async () => {
    if (!currentUser) return;
    try {
      const res = await fetch('/api/admin/users'); // fallback or custom login status
      // We can also re-login or query user status
      const resLogin = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: currentUser.email, password: currentUser.password || 'password123' })
      });
      if (resLogin.ok) {
        const data = await resLogin.json();
        setCurrentUser(data.user);
        localStorage.setItem('course_user', JSON.stringify(data.user));
      }
    } catch (err) {
      console.error('Error refreshing status:', err);
    }
  };

  return (
    <Router>
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navbar currentUser={currentUser} onLogout={handleLogout} />

        <main style={{ flex: 1 }}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/payment" element={<PaymentPage />} />
            <Route path="/auth" element={<AuthPage onLoginSuccess={handleLoginSuccess} />} />
            <Route
              path="/dashboard"
              element={<DashboardPage currentUser={currentUser} onRefreshStatus={handleRefreshStatus} />}
            />

            {/* Dedicated Hidden Admin Routes */}
            <Route
              path="/admin-login"
              element={<AdminLoginPage onAdminLoginSuccess={handleAdminLoginSuccess} />}
            />
            <Route
              path="/admin-panel"
              element={
                adminToken ? (
                  <AdminPanelPage adminToken={adminToken} onAdminLogout={handleAdminLogout} />
                ) : (
                  <Navigate to="/admin-login" replace />
                )
              }
            />

            {/* Catch-all fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <footer
          style={{
            borderTop: 'var(--border-glass)',
            padding: '2rem',
            textAlign: 'center',
            color: 'var(--color-text-muted)',
            fontSize: '0.88rem',
            background: 'rgba(9, 13, 22, 0.95)'
          }}
        >
          <div>© {new Date().getFullYear()} Kush Sheta Masterclass. All Rights Reserved.</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--color-text-dim)', marginTop: '0.4rem' }}>
            Encrypted End-to-End UPI Payment Verification System
          </div>
        </footer>
      </div>
    </Router>
  );
}
