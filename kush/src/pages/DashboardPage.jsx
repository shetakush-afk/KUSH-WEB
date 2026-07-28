import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Play, FileText, CheckCircle2, Lock, Download, MessageSquare, RefreshCw, Sparkles, Shield, UserCheck } from 'lucide-react';

export default function DashboardPage({ currentUser, onRefreshStatus }) {
  const [activeModule, setActiveModule] = useState(0);
  const [checking, setChecking] = useState(false);

  if (!currentUser) {
    return (
      <div style={{ maxWidth: '500px', margin: '4rem auto', textAlign: 'center', padding: '0 1rem' }}>
        <div className="glass-card-glow" style={{ padding: '3rem 2rem' }}>
          <Lock size={48} className="text-gradient" style={{ marginBottom: '1.2rem' }} />
          <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.8rem' }}>Member Access Required</h2>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem', fontSize: '1rem' }}>
            Please log in with your registered account credentials to view course materials.
          </p>
          <Link to="/auth" className="btn-primary" style={{ padding: '0.8rem 2rem' }}>
            Go to Member Login
          </Link>
        </div>
      </div>
    );
  }

  // Pending Approval State
  if (currentUser.status !== 'approved') {
    return (
      <div style={{ maxWidth: '650px', margin: '3rem auto 5rem auto', padding: '0 1.2rem' }}>
        <div className="glass-card-glow" style={{ padding: '3rem 2.2rem', textAlign: 'center' }}>
          <div
            style={{
              width: '70px',
              height: '70px',
              borderRadius: '50%',
              background: 'rgba(245, 158, 11, 0.15)',
              color: '#fbbf24',
              display: 'flex',
              alignItems: 'center',
              justify-content: 'center',
              margin: '0 auto 1.5rem auto',
              border: '1px solid rgba(245, 158, 11, 0.4)'
            }}
          >
            <Clock size={34} />
          </div>

          <h2 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: '0.8rem' }}>
            Payment Verification <span style={{ color: '#fbbf24' }}>Pending</span>
          </h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '1.05rem', marginBottom: '2rem' }}>
            Thank you, <strong style={{ color: '#fff' }}>{currentUser.username}</strong>! Your UTR payment details have been logged and submitted for manual verification.
          </p>

          <div
            style={{
              background: 'var(--color-bg-input)',
              border: 'var(--border-glass)',
              borderRadius: 'var(--radius-md)',
              padding: '1.5rem',
              textAlign: 'left',
              marginBottom: '2rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.8rem'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
              <span style={{ color: 'var(--color-text-dim)' }}>Account Username:</span>
              <span style={{ fontWeight: 600 }}>{currentUser.username}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
              <span style={{ color: 'var(--color-text-dim)' }}>Selected Tier:</span>
              <span style={{ fontWeight: 600, color: 'var(--color-primary)' }}>{currentUser.plan}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
              <span style={{ color: 'var(--color-text-dim)' }}>Submitted UTR Reference:</span>
              <span style={{ fontWeight: 700, letterSpacing: '0.05em', color: '#38bdf8' }}>{currentUser.utr}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
              <span style={{ color: 'var(--color-text-dim)' }}>Status:</span>
              <span className="badge badge-pending">
                <Clock size={12} /> Pending Approval
              </span>
            </div>
          </div>

          <p style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)', marginBottom: '1.5rem' }}>
            Verification usually takes 5 - 30 minutes. Once Kush Sheta clicks <strong>Approve</strong> in the admin panel, your dashboard will instantly unlock.
          </p>

          <button
            onClick={async () => {
              setChecking(true);
              await onRefreshStatus();
              setTimeout(() => setChecking(false), 800);
            }}
            className="btn-secondary"
            style={{ padding: '0.8rem 1.6rem' }}
          >
            <RefreshCw size={16} className={checking ? 'spin' : ''} />
            {checking ? 'Checking Status...' : 'Check Approval Status'}
          </button>
        </div>
      </div>
    );
  }

  // Approved Course Dashboard
  const modules = [
    {
      title: 'Module 1: The Core Execution Mindset',
      duration: '45 mins',
      lessons: [
        { id: 1, title: 'Lesson 1.1: Foundations of Scale', time: '12:40', embedId: 'dQw4w9WgXcQ' },
        { id: 2, title: 'Lesson 1.2: Systemizing Operations', time: '18:15', embedId: 'dQw4w9WgXcQ' },
        { id: 3, title: 'Lesson 1.3: Setting Up Your Pipeline', time: '14:20', embedId: 'dQw4w9WgXcQ' }
      ]
    },
    {
      title: 'Module 2: High-Ticket Acquisition',
      duration: '1 hr 10 mins',
      lessons: [
        { id: 4, title: 'Lesson 2.1: Organic Outreach Playbook', time: '22:10', embedId: 'dQw4w9WgXcQ' },
        { id: 5, title: 'Lesson 2.2: Closing Strategy & Script', time: '28:45', embedId: 'dQw4w9WgXcQ' },
        { id: 6, title: 'Lesson 2.3: Contract Automation', time: '19:10', embedId: 'dQw4w9WgXcQ' }
      ]
    },
    {
      title: 'Module 3: Advanced Scaling & Automation',
      duration: '1 hr 30 mins',
      lessons: [
        { id: 7, title: 'Lesson 3.1: AI Workflow Integration', time: '30:00', embedId: 'dQw4w9WgXcQ' },
        { id: 8, title: 'Lesson 3.2: Managing Remote Teams', time: '35:20', embedId: 'dQw4w9WgXcQ' }
      ]
    }
  ];

  const currentModule = modules[activeModule];

  return (
    <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '2rem 1.5rem 5rem 1.5rem' }}>
      {/* Header banner */}
      <div
        className="glass-card-glow"
        style={{
          padding: '1.5rem 2rem',
          marginBottom: '2rem',
          display: 'flex',
          justify-content: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.2rem' }}>
            <span className="badge badge-approved">
              <UserCheck size={12} /> Approved Student
            </span>
            <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{currentUser.plan} Member</span>
          </div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>
            Welcome back, <span className="text-gradient">{currentUser.username}</span>!
          </h1>
        </div>

        <div style={{ display: 'flex', gap: '1rem' }}>
          <a
            href="https://telegram.org"
            target="_blank"
            rel="noreferrer"
            className="btn-secondary"
            style={{ fontSize: '0.88rem', padding: '0.6rem 1.2rem' }}
          >
            <MessageSquare size={16} color="#38bdf8" /> VIP Telegram Group
          </a>
        </div>
      </div>

      {/* Main Course Player Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '2.2fr 1fr', gap: '2rem' }}>
        {/* Video Player Box */}
        <div>
          <div
            className="glass-card"
            style={{
              overflow: 'hidden',
              background: '#040711',
              borderRadius: 'var(--radius-md)',
              aspectRatio: '16/9',
              marginBottom: '1.5rem'
            }}
          >
            <iframe
              width="100%"
              height="100%"
              src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"
              title="Course Video Lesson"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          </div>

          <div className="glass-card" style={{ padding: '1.8rem' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              {currentModule.lessons[0].title}
            </h2>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem', marginBottom: '1.5rem' }}>
              In this core session, Kush Sheta breaks down the architecture and blueprint for high-ticket scalability. Take detailed notes and access the resources below.
            </p>

            <h4 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FileText size={18} className="text-gradient" /> Downloadable Resources & Assets
            </h4>

            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <button className="btn-secondary" style={{ fontSize: '0.85rem', padding: '0.6rem 1rem' }}>
                <Download size={14} /> Course Slide Deck (PDF)
              </button>
              <button className="btn-secondary" style={{ fontSize: '0.85rem', padding: '0.6rem 1rem' }}>
                <Download size={14} /> Automation Templates (.json)
              </button>
            </div>
          </div>
        </div>

        {/* Course Modules Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Course Modules</h3>

          {modules.map((mod, modIdx) => (
            <div
              key={modIdx}
              className="glass-card"
              style={{
                padding: '1.2rem',
                border: activeModule === modIdx ? '1px solid var(--color-primary)' : 'var(--border-glass)',
                background: activeModule === modIdx ? 'rgba(99, 102, 241, 0.08)' : 'var(--color-bg-card)',
                cursor: 'pointer'
              }}
              onClick={() => setActiveModule(modIdx)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
                <h4 style={{ fontSize: '0.98rem', fontWeight: 700 }}>{mod.title}</h4>
                <span style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)' }}>{mod.duration}</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {mod.lessons.map((les) => (
                  <div
                    key={les.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justify-content: 'space-between',
                      fontSize: '0.85rem',
                      padding: '0.4rem 0.6rem',
                      borderRadius: '6px',
                      background: 'rgba(255, 255, 255, 0.03)'
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--color-text-muted)' }}>
                      <Play size={12} color="var(--color-primary)" /> {les.title}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)' }}>{les.time}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
