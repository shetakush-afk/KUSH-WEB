import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, LogIn, Users, CheckCircle2, Clock, ShieldCheck, RefreshCw, LogOut, Search, Sparkles } from 'lucide-react';

export default function AdminPanelPage({ adminToken, onAdminLogout }) {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ visits: 0, loginAttempts: 0, totalUsers: 0, pendingApprovals: 0, approvedUsers: 0 });
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [approvingId, setApprovingId] = useState(null);
  const [successNotice, setSuccessNotice] = useState('');

  const token = adminToken || sessionStorage.getItem('adminToken');

  const fetchData = async () => {
    if (!token) {
      navigate('/admin-login');
      return;
    }

    try {
      setLoading(true);
      setError('');

      // Fetch Analytics Stats
      const statsRes = await fetch('/api/admin/stats', {
        headers: { Authorization: token }
      });
      if (!statsRes.ok) throw new Error('Failed to load admin stats. Session may have expired.');
      const statsData = await statsRes.json();
      setStats(statsData);

      // Fetch Registered Users List
      const usersRes = await fetch('/api/admin/users', {
        headers: { Authorization: token }
      });
      if (!usersRes.ok) throw new Error('Failed to load users list.');
      const usersData = await usersRes.json();
      setUsers(usersData.users || []);
    } catch (err) {
      setError(err.message);
      if (err.message.includes('Unauthorized') || err.message.includes('expired')) {
        onAdminLogout();
        navigate('/admin-login');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handleApprove = async (userId, username) => {
    try {
      setApprovingId(userId);
      const res = await fetch('/api/admin/approve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token
        },
        body: JSON.stringify({ userId })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to approve user.');

      setSuccessNotice(`User "${username}" has been successfully APPROVED! They now have full course access.`);
      setTimeout(() => setSuccessNotice(''), 4000);

      // Refresh list and stats immediately
      fetchData();
    } catch (err) {
      alert(err.message);
    } finally {
      setApprovingId(null);
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.utr.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.plan.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '2rem 1.5rem 5rem 1.5rem' }}>
      {/* Top Header */}
      <div
        className="glass-card-glow"
        style={{
          padding: '1.8rem 2.2rem',
          marginBottom: '2.5rem',
          display: 'flex',
          justify-content: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          border: '1px solid rgba(168, 85, 247, 0.4)'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.3rem' }}>
            <span className="badge badge-admin">
              <ShieldCheck size={14} /> Super Admin Dashboard
            </span>
            <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Logged in as: kushsheta</span>
          </div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800 }}>Course Administration & Analytics</h1>
        </div>

        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <button onClick={fetchData} className="btn-secondary" style={{ fontSize: '0.88rem' }}>
            <RefreshCw size={16} className={loading ? 'spin' : ''} /> Sync Data
          </button>
          <button
            onClick={() => {
              onAdminLogout();
              sessionStorage.removeItem('adminToken');
              navigate('/admin-login');
            }}
            className="btn-secondary"
            style={{ fontSize: '0.88rem', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#fca5a5' }}
          >
            <LogOut size={16} /> Admin Logout
          </button>
        </div>
      </div>

      {successNotice && <div className="alert-success" style={{ marginBottom: '2rem', fontSize: '1rem' }}>{successNotice}</div>}
      {error && <div className="alert-error" style={{ marginBottom: '2rem' }}>{error}</div>}

      {/* Real-time Analytics Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
        {/* Total Visits Card */}
        <div className="glass-card" style={{ padding: '1.8rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <span style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', fontWeight: 500 }}>Total Website Visits</span>
            <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(99, 102, 241, 0.15)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Eye size={22} />
            </div>
          </div>
          <div style={{ fontSize: '2.5rem', fontWeight: 800 }} className="text-gradient">
            {stats.visits.toLocaleString()}
          </div>
          <span style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)' }}>Real-time page views tracked</span>
        </div>

        {/* Total Login Attempts Card */}
        <div className="glass-card" style={{ padding: '1.8rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <span style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', fontWeight: 500 }}>Total Login Attempts</span>
            <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(168, 85, 247, 0.15)', color: 'var(--color-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <LogIn size={22} />
            </div>
          </div>
          <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--color-accent)' }}>
            {stats.loginAttempts.toLocaleString()}
          </div>
          <span style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)' }}>Auth attempts recorded</span>
        </div>

        {/* Pending Approvals Card */}
        <div className="glass-card" style={{ padding: '1.8rem', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <span style={{ fontSize: '0.9rem', color: '#fbbf24', fontWeight: 500 }}>Pending UTR Approvals</span>
            <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Clock size={22} />
            </div>
          </div>
          <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#fbbf24' }}>
            {stats.pendingApprovals}
          </div>
          <span style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)' }}>Action required by Kush Sheta</span>
        </div>

        {/* Active Approved Users Card */}
        <div className="glass-card" style={{ padding: '1.8rem', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <span style={{ fontSize: '0.9rem', color: '#34d399', fontWeight: 500 }}>Approved Course Members</span>
            <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.15)', color: '#34d399', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CheckCircle2 size={22} />
            </div>
          </div>
          <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#34d399' }}>
            {stats.approvedUsers}
          </div>
          <span style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)' }}>Active student accounts</span>
        </div>
      </div>

      {/* User Management & Approval Table */}
      <div className="glass-card-glow" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.8rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 800 }}>User Management & Payment Approvals</h3>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
              Review submitted UPI UTR transaction numbers and grant instant course dashboard access.
            </p>
          </div>

          <div style={{ position: 'relative', width: '300px' }}>
            <input
              type="text"
              className="form-input"
              style={{ width: '100%', paddingLeft: '2.4rem' }}
              placeholder="Search user, UTR, or plan..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search size={16} style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-dim)' }} />
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.1)', color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
                <th style={{ padding: '0.9rem 1rem' }}>USER DETAILS</th>
                <th style={{ padding: '0.9rem 1rem' }}>SELECTED PLAN</th>
                <th style={{ padding: '0.9rem 1rem' }}>SUBMITTED UTR NO.</th>
                <th style={{ padding: '0.9rem 1rem' }}>REGISTRATION DATE</th>
                <th style={{ padding: '0.9rem 1rem' }}>STATUS</th>
                <th style={{ padding: '0.9rem 1rem', textAlign: 'right' }}>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
                    No matching user records found.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => (
                  <tr key={u.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)', fontSize: '0.92rem' }}>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ fontWeight: 700, color: 'var(--color-text-main)' }}>{u.username}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{u.email}</div>
                    </td>

                    <td style={{ padding: '1rem' }}>
                      <span style={{ fontWeight: 600, color: 'var(--color-primary)' }}>{u.plan}</span>
                    </td>

                    <td style={{ padding: '1rem' }}>
                      <span
                        style={{
                          fontFamily: 'monospace',
                          fontSize: '0.95rem',
                          background: 'rgba(255, 255, 255, 0.06)',
                          padding: '0.3rem 0.6rem',
                          borderRadius: '6px',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          color: '#38bdf8'
                        }}
                      >
                        {u.utr}
                      </span>
                    </td>

                    <td style={{ padding: '1rem', color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
                      {new Date(u.createdAt).toLocaleDateString()} {new Date(u.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>

                    <td style={{ padding: '1rem' }}>
                      {u.status === 'approved' ? (
                        <span className="badge badge-approved">
                          <CheckCircle2 size={12} /> Approved
                        </span>
                      ) : (
                        <span className="badge badge-pending">
                          <Clock size={12} /> Pending Approval
                        </span>
                      )}
                    </td>

                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                      {u.status === 'pending' ? (
                        <button
                          onClick={() => handleApprove(u.id, u.username)}
                          disabled={approvingId === u.id}
                          className="btn-success"
                        >
                          <CheckCircle2 size={14} /> {approvingId === u.id ? 'Approving...' : 'Approve User'}
                        </button>
                      ) : (
                        <span style={{ fontSize: '0.82rem', color: '#34d399', fontWeight: 600 }}>Access Granted</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
