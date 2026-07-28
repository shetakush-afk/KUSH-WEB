import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Lock, User, Mail, CreditCard, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';

export default function AuthPage({ onLoginSuccess }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'signup' ? 'signup' : 'login';

  const [activeTab, setActiveTab] = useState(initialTab);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Form states
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [plan, setPlan] = useState('VIP Masterclass');
  const [utr, setUtr] = useState('');

  useEffect(() => {
    // Check if user came from payment page with pre-filled details
    const pendingPayment = sessionStorage.getItem('pending_payment');
    if (pendingPayment) {
      try {
        const parsed = JSON.parse(pendingPayment);
        if (parsed.plan) setPlan(parsed.plan);
        if (parsed.utr) setUtr(parsed.utr);
      } catch (err) {
        console.error('Error parsing payment intent:', err);
      }
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: email, password })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Login failed.');
      }

      onLoginSuccess(data.user);

      if (data.user.status === 'approved') {
        navigate('/dashboard');
      } else {
        navigate('/dashboard'); // Shows pending approval view inside dashboard
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!utr) {
      setError('Please submit your UTR reference number from the payment page first.');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password, plan, utr })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Signup failed.');
      }

      sessionStorage.removeItem('pending_payment');
      onLoginSuccess(data.user);
      setSuccessMsg('Account created successfully! Redirecting to dashboard status page...');

      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '480px', margin: '3rem auto 5rem auto', padding: '0 1rem' }}>
      <div className="glass-card-glow" style={{ padding: '2.5rem 2rem' }}>
        {/* Tab Header */}
        <div
          style={{
            display: 'flex',
            background: 'var(--color-bg-input)',
            padding: '0.3rem',
            borderRadius: 'var(--radius-sm)',
            marginBottom: '2rem',
            border: 'var(--border-glass)'
          }}
        >
          <button
            onClick={() => { setActiveTab('login'); setError(''); setSuccessMsg(''); }}
            style={{
              flex: 1,
              padding: '0.6rem',
              border: 'none',
              borderRadius: 'var(--radius-sm)',
              background: activeTab === 'login' ? 'var(--color-primary)' : 'transparent',
              color: activeTab === 'login' ? '#fff' : 'var(--color-text-muted)',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            Member Login
          </button>

          <button
            onClick={() => { setActiveTab('signup'); setError(''); setSuccessMsg(''); }}
            style={{
              flex: 1,
              padding: '0.6rem',
              border: 'none',
              borderRadius: 'var(--radius-sm)',
              background: activeTab === 'signup' ? 'var(--color-primary)' : 'transparent',
              color: activeTab === 'signup' ? '#fff' : 'var(--color-text-muted)',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            Register Account
          </button>
        </div>

        {error && <div className="alert-error">{error}</div>}
        {successMsg && <div className="alert-success"><CheckCircle2 size={16} /> {successMsg}</div>}

        {activeTab === 'login' ? (
          /* Login Form */
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label className="form-label">Email or Username</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  className="form-input"
                  style={{ width: '100%', paddingLeft: '2.5rem' }}
                  placeholder="name@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <User size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-dim)' }} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="password"
                  className="form-input"
                  style={{ width: '100%', paddingLeft: '2.5rem' }}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <Lock size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-dim)' }} />
              </div>
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={loading}>
              {loading ? 'Authenticating...' : 'Sign In to Dashboard'} <ArrowRight size={16} />
            </button>

            <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
              Don't have an account yet?{' '}
              <Link to="/payment" style={{ color: 'var(--color-primary)', fontWeight: 600, textDecoration: 'none' }}>
                Pay & Enroll Here
              </Link>
            </div>
          </form>
        ) : (
          /* Signup Form */
          <form onSubmit={handleSignup}>
            <div className="form-group">
              <label className="form-label">Desired Username *</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  className="form-input"
                  style={{ width: '100%', paddingLeft: '2.5rem' }}
                  placeholder="e.g. rahul_sharma"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
                <User size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-dim)' }} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="email"
                  className="form-input"
                  style={{ width: '100%', paddingLeft: '2.5rem' }}
                  placeholder="rahul@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <Mail size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-dim)' }} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Create Password *</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="password"
                  className="form-input"
                  style={{ width: '100%', paddingLeft: '2.5rem' }}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <Lock size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-dim)' }} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Selected Membership Plan</label>
              <select
                className="form-input"
                value={plan}
                onChange={(e) => setPlan(e.target.value)}
                style={{ width: '100%', backgroundColor: 'var(--color-bg-input)' }}
              >
                <option value="VIP Masterclass">VIP Masterclass (₹7,999)</option>
                <option value="Standard Tier">Standard Tier (₹4,999)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Submitted UPI UTR Reference No. *</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  className="form-input"
                  style={{ width: '100%', paddingLeft: '2.5rem', borderColor: !utr ? '#f59e0b' : 'var(--border-glass)' }}
                  placeholder="12-digit UTR No."
                  value={utr}
                  onChange={(e) => setUtr(e.target.value)}
                  required
                />
                <CreditCard size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-dim)' }} />
              </div>
              {!utr && (
                <span style={{ fontSize: '0.78rem', color: '#fbbf24', marginTop: '0.2rem' }}>
                  If you haven't paid yet, please <Link to="/payment" style={{ color: '#fbbf24' }}>go to payment page first</Link>.
                </span>
              )}
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={loading}>
              {loading ? 'Creating Account...' : 'Complete Registration'} <ArrowRight size={16} />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
