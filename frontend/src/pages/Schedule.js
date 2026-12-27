import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import './Schedule.css';

const DURATIONS = [30, 45, 60, 90, 120];
const STATUS_COLORS = {
  pending:   { bg: 'rgba(255,209,102,0.12)', border: 'rgba(255,209,102,0.3)', color: '#ffd166' },
  accepted:  { bg: 'rgba(6,214,160,0.12)',   border: 'rgba(6,214,160,0.3)',   color: '#06d6a0' },
  declined:  { bg: 'rgba(255,107,107,0.10)', border: 'rgba(255,107,107,0.3)', color: '#ff6b6b' },
  cancelled: { bg: 'rgba(100,100,120,0.12)', border: 'rgba(100,100,120,0.3)', color: '#888' },
  completed: { bg: 'rgba(124,111,254,0.12)', border: 'rgba(124,111,254,0.3)', color: '#a89ffe' },
};

function BookModal({ conversations, onClose, onBooked }) {
  const { user } = useAuth();
  const [form, setForm] = useState({
    toUserId: '',
    title: '',
    description: '',
    skillTopic: '',
    scheduledAt: '',
    duration: 60,
  });
  const [loading, setLoading] = useState(false);

  // Default date to tomorrow at 10am
  useEffect(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(10, 0, 0, 0);
    const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    setForm(f => ({ ...f, scheduledAt: local }));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.toUserId) return toast.error('Please select a person');
    if (!form.title.trim()) return toast.error('Please enter a session title');
    if (!form.scheduledAt) return toast.error('Please pick a date & time');
    if (new Date(form.scheduledAt) < new Date()) return toast.error('Please pick a future date');
    setLoading(true);
    try {
      await axios.post('/api/sessions', form);
      toast.success('Session request sent! ✅');
      onBooked();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to book session');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 520 }}>
        <div className="modal-header">
          <div>
            <h2>📅 Schedule a Session</h2>
            <p>Book a skill swap session with your partner</p>
          </div>
          <button className="modal-close" onClick={onClose}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '24px 28px 28px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="form-group">
            <label className="form-label">Session With</label>
            <select className="form-select" value={form.toUserId} onChange={e => setForm(f => ({ ...f, toUserId: e.target.value }))} required>
              <option value="">Choose your swap partner…</option>
              {conversations.map(c => (
                <option key={c.id} value={c.otherUser?.id}>{c.otherUser?.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Session Title</label>
            <input className="form-input" placeholder="e.g. React Basics walkthrough" value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
          </div>

          <div className="form-group">
            <label className="form-label">Skill Topic <span style={{ color: 'var(--text3)' }}>(optional)</span></label>
            <input className="form-input" placeholder="e.g. React Hooks, Figma Prototyping…" value={form.skillTopic}
              onChange={e => setForm(f => ({ ...f, skillTopic: e.target.value }))} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Date & Time</label>
              <input type="datetime-local" className="form-input" value={form.scheduledAt}
                onChange={e => setForm(f => ({ ...f, scheduledAt: e.target.value }))} required
                style={{ colorScheme: 'dark' }} />
            </div>
            <div className="form-group">
              <label className="form-label">Duration</label>
              <select className="form-select" value={form.duration} onChange={e => setForm(f => ({ ...f, duration: Number(e.target.value) }))}>
                {DURATIONS.map(d => <option key={d} value={d}>{d < 60 ? `${d} min` : `${d/60} hr${d > 60 ? 's' : ''}`}</option>)}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Note <span style={{ color: 'var(--text3)' }}>(optional)</span></label>
            <textarea className="form-textarea" placeholder="Any context or agenda for the session…"
              value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              style={{ minHeight: 72 }} />
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Sending…' : '📅 Send Invite'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Schedule() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('upcoming');
  const [showBook, setShowBook] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [sessRes, convRes] = await Promise.all([
        axios.get('/api/sessions'),
        axios.get('/api/conversations'),
      ]);
      setSessions(sessRes.data);
      setConversations(convRes.data);
    } catch { toast.error('Failed to load schedule'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const updateSession = async (id, status) => {
    try {
      await axios.put(`/api/sessions/${id}`, { status });
      toast.success(
        status === 'accepted' ? '✅ Session confirmed!' :
        status === 'declined' ? 'Session declined' :
        status === 'cancelled' ? 'Session cancelled' : 'Updated'
      );
      fetchData();
    } catch { toast.error('Failed to update session'); }
  };

  const now = new Date();

  const upcoming = sessions.filter(s =>
    new Date(s.scheduledAt) >= now && !['declined', 'cancelled'].includes(s.status)
  );
  const incoming = sessions.filter(s =>
    s.toUserId === user?.id && s.status === 'pending'
  );
  const past = sessions.filter(s =>
    new Date(s.scheduledAt) < now || ['declined', 'cancelled', 'completed'].includes(s.status)
  );

  const todaySessions = upcoming.filter(s => {
    const d = new Date(s.scheduledAt);
    return d.toDateString() === now.toDateString();
  });

  const initials = (name) => name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  };
  const formatTime = (dateStr) => new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const formatDuration = (mins) => mins < 60 ? `${mins}m` : `${mins/60}h`;

  const timeUntil = (dateStr) => {
    const diff = new Date(dateStr) - now;
    if (diff < 0) return 'Started';
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `in ${mins}m`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `in ${hrs}h`;
    return `in ${Math.floor(hrs/24)}d`;
  };

  const isStartingSoon = (dateStr) => {
    const diff = new Date(dateStr) - now;
    return diff > 0 && diff < 30 * 60 * 1000;
  };

  const isOwner = (s) => s.fromUserId === user?.id;
  const otherUser = (s) => isOwner(s) ? s.toUser : s.fromUser;

  const renderSessionCard = (s) => {
    const styles = STATUS_COLORS[s.status] || STATUS_COLORS.pending;
    const soon = isStartingSoon(s.scheduledAt) && s.status === 'accepted';

    return (
      <div key={s.id} className={`session-card animate-in ${soon ? 'session-soon' : ''}`}>
        {soon && <div className="soon-banner">🔔 Starting soon — {timeUntil(s.scheduledAt)}</div>}
        <div className="session-card-header">
          <div className="session-user" >
            <div className="avatar" style={{ width: 42, height: 42, fontSize: 13 }}>
              {initials(otherUser(s)?.name || '?')}
            </div>
            <div>
              <div className="session-with">
                {isOwner(s) ? 'With' : 'From'} <strong>{otherUser(s)?.name}</strong>
              </div>
              <div className="session-time-row">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="12" height="12"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                {formatDate(s.scheduledAt)} · {formatTime(s.scheduledAt)} · {formatDuration(s.duration)}
              </div>
            </div>
          </div>
          <div className="session-status-badge" style={{ background: styles.bg, border: `1px solid ${styles.border}`, color: styles.color }}>
            {s.status.charAt(0).toUpperCase() + s.status.slice(1)}
          </div>
        </div>

        <div className="session-body">
          <h4 className="session-title">{s.title}</h4>
          {s.skillTopic && (
            <span className="tag offered" style={{ fontSize: 12 }}>🎯 {s.skillTopic}</span>
          )}
          {s.description && <p className="session-desc">{s.description}</p>}
        </div>

        <div className="session-footer">
          <div className="session-countdown">
            {new Date(s.scheduledAt) > now && !['declined', 'cancelled'].includes(s.status) && (
              <span className={`countdown-pill ${soon ? 'urgent' : ''}`}>
                {soon ? '🚨' : '⏰'} {timeUntil(s.scheduledAt)}
              </span>
            )}
          </div>

          <div className="session-actions">
            {s.toUserId === user?.id && s.status === 'pending' && (
              <>
                <button className="btn btn-danger btn-sm" onClick={() => updateSession(s.id, 'declined')}>Decline</button>
                <button className="btn btn-success btn-sm" onClick={() => updateSession(s.id, 'accepted')}>✓ Accept</button>
              </>
            )}
            {s.status === 'accepted' && (
              <>
                {soon && (
                  <button className="btn btn-primary btn-sm" onClick={() => toast('Video call feature — join via Video Call page!', { icon: '📹' })}>
                    📹 Join Call
                  </button>
                )}
                <button className="btn btn-danger btn-sm" onClick={() => updateSession(s.id, 'cancelled')}>Cancel</button>
              </>
            )}
            {s.status === 'accepted' && new Date(s.scheduledAt) < now && (
              <button className="btn btn-secondary btn-sm" onClick={() => updateSession(s.id, 'completed')}>Mark Complete</button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="schedule-page">
      <div className="schedule-inner">

        {/* Header */}
        <div className="schedule-header animate-in">
          <div>
            <h1>My Schedule</h1>
            <p>Manage your skill swap sessions</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowBook(true)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Book Session
          </button>
        </div>

        {/* Today's sessions alert */}
        {todaySessions.length > 0 && (
          <div className="today-alert animate-in animate-in-delay-1">
            <div className="today-alert-icon">📅</div>
            <div className="today-alert-body">
              <h3>Today's Schedule — {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</h3>
              <div className="today-sessions-list">
                {todaySessions.map(s => (
                  <div key={s.id} className="today-session-item">
                    <span className="today-time">{formatTime(s.scheduledAt)}</span>
                    <span className="today-title">{s.title}</span>
                    <span className="today-with">with {otherUser(s)?.name}</span>
                    {isStartingSoon(s.scheduledAt) && s.status === 'accepted' && (
                      <span className="today-soon">🚨 Starting soon!</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="schedule-tabs animate-in animate-in-delay-1">
          <button className={`req-tab ${tab === 'upcoming' ? 'active' : ''}`} onClick={() => setTab('upcoming')}>
            Upcoming
            {upcoming.length > 0 && <span className="req-tab-count accepted">{upcoming.length}</span>}
          </button>
          <button className={`req-tab ${tab === 'incoming' ? 'active' : ''}`} onClick={() => setTab('incoming')}>
            Invites
            {incoming.length > 0 && <span className="badge">{incoming.length}</span>}
          </button>
          <button className={`req-tab ${tab === 'past' ? 'active' : ''}`} onClick={() => setTab('past')}>
            Past
            {past.length > 0 && <span className="req-tab-count">{past.length}</span>}
          </button>
        </div>

        {/* Sessions list */}
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
            <div className="spinner" />
          </div>
        ) : (
          <div className="sessions-list">
            {tab === 'upcoming' && (
              upcoming.length === 0
                ? <div className="empty-state">
                    <div className="icon">📅</div>
                    <h3>No upcoming sessions</h3>
                    <p>Book a session with one of your swap partners to get started</p>
                    <button className="btn btn-primary" onClick={() => setShowBook(true)}>Book a Session</button>
                  </div>
                : upcoming.map(renderSessionCard)
            )}
            {tab === 'incoming' && (
              incoming.length === 0
                ? <div className="empty-state">
                    <div className="icon">📬</div>
                    <h3>No pending invites</h3>
                    <p>When someone invites you to a session, it'll appear here</p>
                  </div>
                : incoming.map(renderSessionCard)
            )}
            {tab === 'past' && (
              past.length === 0
                ? <div className="empty-state">
                    <div className="icon">📖</div>
                    <h3>No past sessions</h3>
                    <p>Your completed and past sessions will appear here</p>
                  </div>
                : past.map(renderSessionCard)
            )}
          </div>
        )}
      </div>

      {showBook && (
        <BookModal
          conversations={conversations}
          onClose={() => setShowBook(false)}
          onBooked={fetchData}
        />
      )}
    </div>
  );
}