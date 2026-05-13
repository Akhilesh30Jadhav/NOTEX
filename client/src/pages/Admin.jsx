// src/pages/Admin.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import api from '../utils/api.js';

const ROLES = ['student', 'admin'];

export default function Admin() {
  const { user }  = useAuth();
  const toast     = useToast();
  const navigate  = useNavigate();

  const [stats, setStats]           = useState(null);
  const [users, setUsers]           = useState([]);
  const [loadingStats, setLS]       = useState(true);
  const [loadingUsers, setLU]       = useState(true);
  const [search, setSearch]         = useState('');
  const [updating, setUpdating]     = useState(null); // userId being updated
  const [activeTab, setActiveTab]   = useState('overview'); // 'overview' | 'users'

  // Redirect if not admin
  useEffect(() => {
    if (user && user.role !== 'admin') navigate('/dashboard');
  }, [user, navigate]);

  useEffect(() => {
    fetchStats();
    fetchUsers();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get('/admin/stats');
      setStats(res.data);
    } catch {
      toast.error('Failed to load stats.');
    } finally {
      setLS(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await api.get('/admin/users');
      setUsers(res.data || []);
    } catch {
      toast.error('Failed to load users.');
    } finally {
      setLU(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    setUpdating(userId);
    try {
      await api.put(`/admin/users/${userId}`, { role: newRole });
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
      toast.success(`Role updated to "${newRole}" successfully.`);
    } catch (err) {
      toast.error(err.message || 'Failed to update role.');
    } finally {
      setUpdating(null);
    }
  };

  const filtered = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.department?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ minHeight: '100vh', color: '#fff', padding: '3rem 1.5rem' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>

        {/* Header */}
        <div style={{ marginBottom: '2.5rem' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
            padding: '0.25rem 0.75rem', background: '#18181b',
            borderRadius: '6px', border: '1px solid #27272a', marginBottom: '1rem',
          }}>
            <span style={{ fontSize: '12px' }}>🔐</span>
            <span style={{ color: '#a1a1aa', fontWeight: 600, fontSize: '12px', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              Admin Only
            </span>
          </div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '0.5rem' }}>
            Admin <span style={{ color: '#f87171' }}>Panel</span>
          </h1>
          <p style={{ color: '#a1a1aa', fontSize: '1rem' }}>
            Manage users, roles, and monitor platform activity.
          </p>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', borderBottom: '1px solid #27272a', paddingBottom: '0' }}>
          {['overview', 'users'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              style={{
                padding: '0.6rem 1.25rem',
                background: 'none',
                border: 'none',
                borderBottom: activeTab === tab ? '2px solid #818cf8' : '2px solid transparent',
                color: activeTab === tab ? '#fff' : '#71717a',
                fontWeight: 600,
                fontSize: '14px',
                cursor: 'pointer',
                textTransform: 'capitalize',
                transition: 'color 0.2s',
                marginBottom: '-1px',
              }}
            >
              {tab === 'overview' ? '📊 Overview' : '👥 Users'}
            </button>
          ))}
        </div>

        {/* ── OVERVIEW TAB ── */}
        {activeTab === 'overview' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
            <StatCard
              label="Total Users"
              value={loadingStats ? '…' : stats?.totalUsers ?? '—'}
              icon="👥"
              color="#818cf8"
            />
            <StatCard
              label="Total Materials"
              value={loadingStats ? '…' : stats?.totalMaterials ?? '—'}
              icon="📚"
              color="#34d399"
            />
            <StatCard
              label="Admins"
              value={loadingUsers ? '…' : users.filter(u => u.role === 'admin').length}
              icon="🔐"
              color="#f87171"
            />
            <StatCard
              label="Students"
              value={loadingUsers ? '…' : users.filter(u => u.role === 'student').length}
              icon="🎓"
              color="#fbbf24"
            />
          </div>
        )}

        {/* ── USERS TAB ── */}
        {activeTab === 'users' && (
          <div>
            {/* Search */}
            <div style={{ position: 'relative', marginBottom: '1.5rem' }}>
              <span style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#71717a', fontSize: '1rem' }}>🔍</span>
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search by name, email or department…"
                style={{
                  width: '100%', padding: '0.75rem 1rem 0.75rem 2.75rem',
                  background: '#18181b', border: '1px solid #27272a',
                  borderRadius: '8px', fontSize: '14px', color: '#f4f4f5', outline: 'none',
                  boxSizing: 'border-box',
                }}
                onFocus={e => e.target.style.borderColor = '#818cf8'}
                onBlur={e => e.target.style.borderColor = '#27272a'}
              />
            </div>

            {/* Table */}
            {loadingUsers ? (
              <div style={{ textAlign: 'center', padding: '4rem', color: '#71717a' }}>Loading users…</div>
            ) : (
              <div style={{ border: '1px solid #27272a', borderRadius: '10px', overflow: 'hidden' }}>
                {/* Header Row */}
                <div style={{
                  display: 'grid', gridTemplateColumns: '2fr 2fr 1.5fr 1fr 1.5fr',
                  background: '#18181b', padding: '0.75rem 1.25rem',
                  borderBottom: '1px solid #27272a', gap: '1rem',
                }}>
                  {['Name', 'Email', 'Department', 'Year', 'Role'].map(h => (
                    <span key={h} style={{ fontSize: '11px', fontWeight: 700, color: '#71717a', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</span>
                  ))}
                </div>

                {filtered.length === 0 ? (
                  <div style={{ padding: '3rem', textAlign: 'center', color: '#71717a', fontSize: '14px' }}>
                    No users found.
                  </div>
                ) : (
                  filtered.map((u, i) => (
                    <div key={u.id}
                      style={{
                        display: 'grid', gridTemplateColumns: '2fr 2fr 1.5fr 1fr 1.5fr',
                        padding: '1rem 1.25rem', gap: '1rem',
                        borderBottom: i < filtered.length - 1 ? '1px solid #27272a' : 'none',
                        alignItems: 'center',
                        background: i % 2 === 0 ? 'rgba(24,24,27,0.5)' : 'rgba(9,9,11,0.3)',
                        transition: 'background 0.15s',
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(129,140,248,0.05)'}
                      onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? 'rgba(24,24,27,0.5)' : 'rgba(9,9,11,0.3)'}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <div style={{
                          width: '32px', height: '32px', borderRadius: '50%',
                          background: 'linear-gradient(135deg, #818cf8, #a78bfa)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '13px', fontWeight: 700, flexShrink: 0,
                        }}>
                          {u.name?.[0]?.toUpperCase() || '?'}
                        </div>
                        <span style={{ fontSize: '14px', fontWeight: 600, color: '#f4f4f5', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {u.name}
                        </span>
                      </div>
                      <span style={{ fontSize: '13px', color: '#a1a1aa', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.email}</span>
                      <span style={{ fontSize: '13px', color: '#a1a1aa' }}>{u.department || '—'}</span>
                      <span style={{ fontSize: '13px', color: '#a1a1aa' }}>{u.year ? `Year ${u.year}` : '—'}</span>

                      {/* Role selector */}
                      <select
                        value={u.role}
                        onChange={e => handleRoleChange(u.id, e.target.value)}
                        disabled={updating === u.id || u.id === user?.id}
                        style={{
                          background: u.role === 'admin' ? 'rgba(248,113,113,0.12)' : 'rgba(129,140,248,0.12)',
                          border: `1px solid ${u.role === 'admin' ? 'rgba(248,113,113,0.35)' : 'rgba(129,140,248,0.35)'}`,
                          color: u.role === 'admin' ? '#fca5a5' : '#a5b4fc',
                          borderRadius: '6px',
                          padding: '0.35rem 0.6rem',
                          fontSize: '12px',
                          fontWeight: 600,
                          cursor: updating === u.id || u.id === user?.id ? 'not-allowed' : 'pointer',
                          outline: 'none',
                          opacity: updating === u.id ? 0.5 : 1,
                        }}
                      >
                        {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                      </select>
                    </div>
                  ))
                )}
              </div>
            )}

            <p style={{ marginTop: '1rem', fontSize: '12px', color: '#52525b', textAlign: 'right' }}>
              {filtered.length} of {users.length} users shown
            </p>
          </div>
        )}

      </div>
    </div>
  );
}

function StatCard({ label, value, icon, color }) {
  return (
    <div style={{
      background: 'rgba(24,24,27,0.7)',
      border: '1px solid #27272a',
      borderRadius: '10px',
      padding: '1.5rem',
      backdropFilter: 'blur(10px)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <span style={{ fontSize: '1.5rem' }}>{icon}</span>
        <div style={{
          width: '10px', height: '10px', borderRadius: '50%',
          background: color, boxShadow: `0 0 8px ${color}`,
        }} />
      </div>
      <div style={{ fontSize: '2.25rem', fontWeight: 800, color: '#fff', lineHeight: 1 }}>{value}</div>
      <div style={{ marginTop: '0.5rem', fontSize: '13px', color: '#71717a', fontWeight: 500 }}>{label}</div>
    </div>
  );
}
