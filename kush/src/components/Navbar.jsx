import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Shield, Sparkles, User, LogOut, CheckCircle } from 'lucide-react';

export default function Navbar({ currentUser, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();

  const isAuthOrPayment = ['/auth', '/payment'].includes(location.pathname);

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        <div className="logo-icon">
          <Sparkles size={20} />
        </div>
        <span>KUSH SHETA<span className="text-gradient"> MASTERCLASS</span></span>
      </Link>

      <ul className="nav-links">
        <li>
          <Link to="/" className="nav-link">
            Overview
          </Link>
        </li>
        <li>
          <Link to="/dashboard" className="nav-link">
            Course Dashboard
          </Link>
        </li>

        {currentUser ? (
          <li style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.05)', padding: '0.4rem 0.9rem', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.1)' }}>
              <User size={16} className="text-gradient" />
              <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{currentUser.username}</span>
              {currentUser.status === 'approved' ? (
                <span className="badge badge-approved" style={{ fontSize: '0.7rem' }}>
                  <CheckCircle size={10} /> Approved
                </span>
              ) : (
                <span className="badge badge-pending" style={{ fontSize: '0.7rem' }}>
                  Pending
                </span>
              )}
            </div>
            <button
              onClick={() => {
                onLogout();
                navigate('/');
              }}
              className="btn-secondary"
              style={{ padding: '0.4rem 0.9rem', fontSize: '0.85rem' }}
            >
              <LogOut size={14} /> Logout
            </button>
          </li>
        ) : (
          !isAuthOrPayment && (
            <li style={{ display: 'flex', gap: '0.8rem' }}>
              <Link to="/auth" className="btn-secondary">
                Login
              </Link>
              <Link to="/payment" className="btn-primary">
                Enroll Now
              </Link>
            </li>
          )
        )}
      </ul>
    </nav>
  );
}
