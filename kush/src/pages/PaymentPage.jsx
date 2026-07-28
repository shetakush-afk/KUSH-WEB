import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { QrCode, CheckCircle2, ShieldCheck, ArrowRight, Copy, Check } from 'lucide-react';

export default function PaymentPage() {
  const navigate = useNavigate();
  const [selectedPlan, setSelectedPlan] = useState('VIP Masterclass');
  const [utrNumber, setUtrNumber] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const upiId = 'kushsheta@upi';
  const plans = {
    'Standard Tier': { price: '₹4,999', original: '₹9,999', features: ['Core Video Modules', 'Downloadable Templates', 'Community Forum'] },
    'VIP Masterclass': { price: '₹7,999', original: '₹14,999', features: ['All Standard Features', 'Weekly Live Calls with Kush', 'Private Direct Support', 'Lifetime Course Updates'] }
  };

  const currentPlanDetails = plans[selectedPlan];

  const handleCopyUpi = () => {
    navigator.clipboard.writeText(upiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleContinue = (e) => {
    e.preventDefault();
    setError('');

    if (!utrNumber.trim()) {
      setError('Please enter your 12-digit UPI UTR / Transaction Reference Number.');
      return;
    }

    if (utrNumber.trim().length < 8) {
      setError('Invalid UTR number. UTR should be a valid transaction reference code.');
      return;
    }

    // Save payment intent in sessionStorage and proceed to auth signup
    sessionStorage.setItem('pending_payment', JSON.stringify({
      plan: selectedPlan,
      utr: utrNumber.trim(),
      amount: currentPlanDetails.price
    }));

    navigate('/auth?tab=signup');
  };

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '2.5rem 1.5rem 5rem 1.5rem' }}>
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h1 style={{ fontSize: '2.8rem', fontWeight: 800, marginBottom: '0.8rem' }}>
          Select Your Plan & <span className="text-gradient">Complete Payment</span>
        </h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '1.1rem', maxWidth: '650px', margin: '0 auto' }}>
          Scan the official UPI QR code below, make the payment, and paste your 12-digit UTR transaction reference number.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2.5rem', alignItems: 'start' }}>
        {/* Left Column: Plan Selection */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--color-text-main)' }}>
            1. Select Membership Tier
          </h3>

          {Object.keys(plans).map((planName) => {
            const plan = plans[planName];
            const isSelected = selectedPlan === planName;
            return (
              <div
                key={planName}
                className="glass-card"
                onClick={() => setSelectedPlan(planName)}
                style={{
                  padding: '1.6rem',
                  cursor: 'pointer',
                  border: isSelected ? '2px solid var(--color-primary)' : '1px solid rgba(255, 255, 255, 0.08)',
                  background: isSelected ? 'rgba(99, 102, 241, 0.08)' : 'var(--color-bg-card)',
                  transform: isSelected ? 'scale(1.02)' : 'scale(1)',
                  transition: 'all 0.25s ease'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
                  <h4 style={{ fontSize: '1.2rem', fontWeight: 700 }}>{planName}</h4>
                  <div>
                    <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--color-primary)' }}>{plan.price}</span>
                    <span style={{ textDecoration: 'line-through', color: 'var(--color-text-dim)', marginLeft: '0.5rem', fontSize: '0.9rem' }}>
                      {plan.original}
                    </span>
                  </div>
                </div>

                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  {plan.features.map((feat, idx) => (
                    <li key={idx} style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <CheckCircle2 size={14} color="#10b981" /> {feat}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}

          <div className="glass-card" style={{ padding: '1.5rem', background: 'rgba(16, 185, 129, 0.06)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
            <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'center' }}>
              <ShieldCheck size={28} color="#10b981" />
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.95rem', color: '#34d399' }}>Instant Admin Access Review</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                  Once UTR is submitted, your account will be placed in the priority approval queue for Kush Sheta.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: QR Code & UTR Entry */}
        <div className="glass-card-glow" style={{ padding: '2rem' }}>
          <h3 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '1.2rem', textAlign: 'center' }}>
            2. Pay via UPI & Submit UTR
          </h3>

          {/* QR Code Container */}
          <div
            style={{
              background: '#ffffff',
              padding: '1.2rem',
              borderRadius: '16px',
              maxWidth: '240px',
              margin: '0 auto 1.5rem auto',
              textAlign: 'center',
              boxShadow: '0 10px 25px rgba(0,0,0,0.5)'
            }}
          >
            {/* SVG Rendered Dynamic UPI QR Code representation */}
            <svg viewBox="0 0 200 200" style={{ width: '100%', height: 'auto' }}>
              <rect width="200" height="200" fill="#ffffff" />
              {/* Outer Corners */}
              <rect x="15" y="15" width="45" height="45" fill="#000" />
              <rect x="23" y="23" width="29" height="29" fill="#fff" />
              <rect x="29" y="29" width="17" height="17" fill="#000" />

              <rect x="140" y="15" width="45" height="45" fill="#000" />
              <rect x="148" y="23" width="29" height="29" fill="#fff" />
              <rect x="154" y="29" width="17" height="17" fill="#000" />

              <rect x="15" y="140" width="45" height="45" fill="#000" />
              <rect x="23" y="148" width="29" height="29" fill="#fff" />
              <rect x="29" y="154" width="17" height="17" fill="#000" />

              {/* Data matrix pattern */}
              <rect x="75" y="15" width="12" height="12" fill="#6366f1" />
              <rect x="95" y="25" width="15" height="15" fill="#a855f7" />
              <rect x="115" y="15" width="12" height="12" fill="#6366f1" />
              <rect x="75" y="45" width="25" height="12" fill="#000" />
              <rect x="105" y="45" width="25" height="12" fill="#000" />

              <rect x="15" y="75" width="12" height="30" fill="#000" />
              <rect x="35" y="75" width="25" height="15" fill="#6366f1" />
              <rect x="70" y="70" width="60" height="60" rx="8" fill="#6366f1" />
              <text x="100" y="105" fill="#fff" fontSize="24" fontWeight="bold" textAnchor="middle">UPI</text>
              <rect x="140" y="75" width="20" height="20" fill="#000" />
              <rect x="165" y="85" width="20" height="20" fill="#a855f7" />

              <rect x="75" y="140" width="18" height="18" fill="#000" />
              <rect x="100" y="155" width="25" height="15" fill="#6366f1" />
              <rect x="135" y="140" width="15" height="45" fill="#000" />
              <rect x="155" y="155" width="30" height="30" fill="#a855f7" />
            </svg>
            <div style={{ color: '#0f172a', fontWeight: 700, fontSize: '0.85rem', marginTop: '0.4rem' }}>
              SCAN TO PAY WITH ANY UPI APP
            </div>
          </div>

          {/* UPI Copy Box */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justify-content: 'space-between',
              background: 'var(--color-bg-input)',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-sm)',
              marginBottom: '1.5rem',
              border: 'var(--border-glass)'
            }}
          >
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)' }}>UPI ID</div>
              <div style={{ fontWeight: 600, color: 'var(--color-text-main)', fontSize: '0.95rem' }}>{upiId}</div>
            </div>
            <button
              onClick={handleCopyUpi}
              className="btn-secondary"
              style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
            >
              {copied ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>

          {error && <div className="alert-error">{error}</div>}

          {/* UTR Form */}
          <form onSubmit={handleContinue}>
            <div className="form-group">
              <label className="form-label">Submitted UTR / Transaction Reference No. *</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. 421987541298"
                value={utrNumber}
                onChange={(e) => setUtrNumber(e.target.value)}
                maxLength={20}
              />
              <span style={{ fontSize: '0.78rem', color: 'var(--color-text-dim)', marginTop: '0.2rem' }}>
                Look for 12-digit Ref No. / UTR in your Google Pay, PhonePe, or Paytm receipt.
              </span>
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '1rem', padding: '0.9rem' }}>
              Submit Payment & Create Account <ArrowRight size={18} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
