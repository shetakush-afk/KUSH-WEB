import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Play, ArrowRight, CheckCircle2, Star, ShieldCheck, Zap, Video, Users, Award, Lock } from 'lucide-react';

export default function HomePage() {
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    // Record page visit for analytics
    fetch('/api/analytics/visit', { method: 'POST' }).catch((err) => console.log('Analytics visit record error:', err));
  }, []);

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1.5rem 5rem 1.5rem' }}>
      {/* Hero Header */}
      <section style={{ textAlign: 'center', margin: '3rem 0 4rem 0' }}>
        <div
          className="badge badge-admin"
          style={{ marginBottom: '1.2rem', padding: '0.4rem 1.2rem', fontSize: '0.85rem' }}
        >
          <Zap size={14} /> EXCLUSIVE PRIVATE MASTERCLASS 2026
        </div>
        <h1
          style={{
            fontSize: '3.5rem',
            fontWeight: 800,
            lineHeight: 1.15,
            marginBottom: '1.2rem',
            maxWidth: '900px',
            margin: '0 auto 1.2rem auto'
          }}
        >
          Master High-Ticket Skills with <span className="text-gradient">Kush Sheta</span>
        </h1>
        <p
          style={{
            fontSize: '1.2rem',
            color: 'var(--color-text-muted)',
            maxWidth: '700px',
            margin: '0 auto 2.5rem auto'
          }}
        >
          The step-by-step private framework to scale your expertise, automate client workflows, and unlock financial freedom.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '1.2rem', flexWrap: 'wrap' }}>
          <Link to="/payment" className="btn-primary" style={{ padding: '1rem 2.2rem', fontSize: '1.1rem' }}>
            Get Instant Access <ArrowRight size={20} />
          </Link>
          <a href="#preview" className="btn-secondary" style={{ padding: '1rem 2rem', fontSize: '1.05rem' }}>
            <Video size={18} /> Watch Free Preview
          </a>
        </div>
      </section>

      {/* Video Preview Section */}
      <section id="preview" style={{ marginBottom: '5rem' }}>
        <div
          className="glass-card-glow"
          style={{
            position: 'relative',
            overflow: 'hidden',
            padding: '1rem',
            aspectRatio: '16/9',
            maxWidth: '960px',
            margin: '0 auto',
            background: '#040711',
            display: 'flex',
            alignItems: 'center',
            justify-content: 'center'
          }}
        >
          {!isPlaying ? (
            <div
              style={{
                width: '100%',
                height: '100%',
                borderRadius: '16px',
                background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.25), rgba(168, 85, 247, 0.2)), url("https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1200&auto=format&fit=crop") center/cover',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justify-content: 'center',
                position: 'relative',
                cursor: 'pointer'
              }}
              onClick={() => setIsPlaying(true)}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'rgba(9, 13, 22, 0.65)',
                  borderRadius: '16px'
                }}
              />

              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '1.2rem',
                  padding: '2rem',
                  textAlign: 'center'
                }}
              >
                <div
                  style={{
                    width: '80px',
                    height: '80px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))',
                    display: 'flex',
                    alignItems: 'center',
                    justify-content: 'center',
                    color: 'white',
                    boxShadow: '0 0 35px rgba(99, 102, 241, 0.8)',
                    transition: 'transform 0.3s ease'
                  }}
                >
                  <Play size={36} style={{ marginLeft: '4px' }} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.6rem', fontWeight: 700, color: '#fff', marginBottom: '0.3rem' }}>
                    Preview Lesson 01: The Core System
                  </h3>
                  <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>
                    Click to play official course preview video (10:45)
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ width: '100%', height: '100%', position: 'relative' }}>
              <iframe
                width="100%"
                height="100%"
                src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1"
                title="Course Preview Video"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{ borderRadius: '16px' }}
              ></iframe>
            </div>
          )}
        </div>
      </section>

      {/* Course Highlights */}
      <section style={{ marginBottom: '5rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h2 style={{ fontSize: '2.3rem', fontWeight: 700, marginBottom: '0.8rem' }}>
            What You'll Gain inside <span className="text-gradient">The Masterclass</span>
          </h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '1.05rem' }}>
            Designed exclusively for serious learners ready to execute.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.8rem' }}>
          <div className="glass-card" style={{ padding: '2rem' }}>
            <div
              style={{
                width: '50px',
                height: '50px',
                borderRadius: '12px',
                background: 'rgba(99, 102, 241, 0.15)',
                color: 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justify-content: 'center',
                marginBottom: '1.2rem'
              }}
            >
              <Award size={26} />
            </div>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '0.6rem' }}>Private Blueprint</h3>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>
              Get direct access to Kush Sheta's exact frameworks, templates, and high-level execution strategy.
            </p>
          </div>

          <div className="glass-card" style={{ padding: '2rem' }}>
            <div
              style={{
                width: '50px',
                height: '50px',
                borderRadius: '12px',
                background: 'rgba(168, 85, 247, 0.15)',
                color: 'var(--color-accent)',
                display: 'flex',
                alignItems: 'center',
                justify-content: 'center',
                marginBottom: '1.2rem'
              }}
            >
              <Users size={26} />
            </div>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '0.6rem' }}>VIP Community Access</h3>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>
              Join an elite network of ambitious individuals, weekly Q&A sessions, and peer collaboration.
            </p>
          </div>

          <div className="glass-card" style={{ padding: '2rem' }}>
            <div
              style={{
                width: '50px',
                height: '50px',
                borderRadius: '12px',
                background: 'rgba(236, 72, 153, 0.15)',
                color: 'var(--color-accent-pink)',
                display: 'flex',
                alignItems: 'center',
                justify-content: 'center',
                marginBottom: '1.2rem'
              }}
            >
              <Lock size={26} />
            </div>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '0.6rem' }}>Manual Verification</h3>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>
              Every student is manually approved by the admin team to maintain course security and high community quality.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Box */}
      <section className="glass-card-glow" style={{ padding: '3.5rem 2rem', textAlign: 'center' }}>
        <h2 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '1rem' }}>
          Ready to Elevate Your Knowledge?
        </h2>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto 2rem auto' }}>
          Submit your UPI payment transaction UTR for instant admin verification and unlock full lifetime access.
        </p>
        <Link to="/payment" className="btn-primary" style={{ padding: '1rem 2.5rem', fontSize: '1.15rem' }}>
          Proceed to Secure Payment <ArrowRight size={20} />
        </Link>
      </section>
    </div>
  );
}
