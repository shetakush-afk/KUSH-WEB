import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, Lock, User, KeyRound, ArrowRight } from 'lucide-react';

export default function AdminLoginPage({ onAdminLoginSuccess }) {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password })
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        // Requirement 2: "If any unauthorized user tries to access or log in here, immediately block them with an 'Invalid user or pass' error message."
        throw new Error(data.message || 'Invalid user or pass');
      }

      // Store token and call success handler
      sessionStorage.setItem('adminToken', data.token);
      onAdminLoginSuccess(data.admin, data.token);
      navigate('/admin-panel');
    } catch (err) {
      setErrorMessage(err.message || 'Invalid user or pass');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '440px', margin: '4rem auto 6rem auto', padding: '0 1rem' }}>
      <div
        className="glass-card-glow"
        style={{
          padding: '2.8rem 2.2rem',
          border: '1px solid rgba(168, 85, 247, 0.4)',
          boxShadow: '0 0 35px rgba(168, 85, 247, 0.2)'
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, var(--color-accent), var(--color-accent-pink))',
              display: 'flex',
              alignItems: 'center',
              justify-content: 'center',
              color: 'white',
              margin: '0 auto 1.2rem auto',
              boxShadow: '0 0 25px rgba(168, 85, 247, 0.5)'
            }}
          >
            <ShieldAlert size={32} />
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Admin Portal</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginTop: '0.4rem' }}>
            Isolated Restricted Portal for Kush Sheta
          </p>
        </div>

        {errorMessage && (
          <div className="alert-error" style={{ justifyContent: 'center', fontWeight: 600 }}>
            <ShieldAlert size={18} /> {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Admin Identifier</label>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                className="form-input"
                style={{ width: '100%', paddingLeft: '2.5rem' }}
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
              <User size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-dim)' }} />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '1.8rem' }}>
            <label className="form-label">Admin Secret Key</label>
            <div style={{ position: 'relative' }}>
              <input
                type="password"
                className="form-input"
                style={{ width: '100%', paddingLeft: '2.5rem' }}
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <KeyRound size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-dim)' }} />
            </div>
          </div>

          <button
            type="submit"
            className="btn-primary"
            style={{
              width: '100%',
              background: 'linear-gradient(135deg, var(--color-accent) 0%, var(--color-accent-pink) 100%)',
              padding: '0.9rem'
            }}
            disabled={loading}
          >
            {loading ? 'Verifying Credentials...' : 'Authenticate Admin Session'} <ArrowRight size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
