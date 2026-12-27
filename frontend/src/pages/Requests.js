import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import './Requests.css';

export default function Requests() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('incoming');

  const fetchRequests = async () => {
    try {
      const res = await axios.get('/api/requests');
      setRequests(res.data);
    } catch { toast.error('Failed to load requests'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchRequests(); }, []);

  const handleAction = async (id, status) => {
    try {
      await axios.put(`/api/requests/${id}`, { status });
      toast.success(status === 'accepted' ? '🤝 Request accepted! Start chatting.' : 'Request declined.');
      fetchRequests();
      if (status === 'accepted') setTimeout(() => navigate('/chat'), 1200);
    } catch { toast.error('Action failed'); }
  };

  const incoming = requests.filter(r => r.toUserId === user?.id && r.status === 'pending');
  const outgoing = requests.filter(r => r.fromUserId === user?.id);
  const accepted = requests.filter(r =>
    (r.fromUserId === user?.id || r.toUserId === user?.id) && r.status === 'accepted'
  );

  const initials = (name) => name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  const timeAgo = (date) => {
    const diff = Date.now() - new Date(date);
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  const renderCard = (r) => {
    const isIncoming = r.toUserId === user?.id;
    const other = isIncoming ? r.fromUser : r.toUser;

    return (
      <div key={r.id} className="request-card animate-in">
        <div className="request-card-header">
          <div className="request-user" onClick={() => navigate(`/profile/${other?.id}`)}>
            <div className="avatar" style={{ width: 44, height: 44, fontSize: 14 }}>
              {other?.avatar
                ? <img src={other.avatar} alt={other?.name} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                : initials(other?.name || '??')}
            </div>
            <div>
              <div className="request-user-name">{other?.name}</div>
              <div className="request-time">{timeAgo(r.createdAt)}</div>
            </div>
          </div>
          <span className={`status status-${r.status}`}>
            {r.status.charAt(0).toUpperCase() + r.status.slice(1)}
          </span>
        </div>

        <div className="request-swap">
          <div className="swap-item">
            <span className="swap-label">{isIncoming ? 'They offer' : 'You offer'}</span>
            <span className="tag offered">{isIncoming ? r.theirSkill : r.mySkill}</span>
          </div>
          <div className="swap-arrow-sm">⇄</div>
          <div className="swap-item">
            <span className="swap-label">{isIncoming ? 'They want' : 'You want'}</span>
            <span className="tag wanted">{isIncoming ? r.mySkill : r.theirSkill}</span>
          </div>
        </div>

        {r.message && (
          <div className="request-message">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            "{r.message}"
          </div>
        )}

        {r.status === 'pending' && isIncoming && (
          <div className="request-actions">
            <button className="btn btn-danger btn-sm" onClick={() => handleAction(r.id, 'rejected')}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              Decline
            </button>
            <button className="btn btn-success btn-sm" onClick={() => handleAction(r.id, 'accepted')}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><polyline points="20 6 9 17 4 12"/></svg>
              Accept & Chat
            </button>
          </div>
        )}

        {r.status === 'accepted' && (
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/chat')} style={{ alignSelf: 'flex-start' }}>
            Open Chat →
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="requests-page">
      <div className="requests-inner">
        <div className="requests-header animate-in">
          <h1>Swap Requests</h1>
          <p>Manage your skill exchange requests</p>
        </div>

        <div className="requests-tabs animate-in animate-in-delay-1">
          <button className={`req-tab ${tab === 'incoming' ? 'active' : ''}`} onClick={() => setTab('incoming')}>
            Incoming
            {incoming.length > 0 && <span className="badge">{incoming.length}</span>}
          </button>
          <button className={`req-tab ${tab === 'outgoing' ? 'active' : ''}`} onClick={() => setTab('outgoing')}>
            Sent
            {outgoing.length > 0 && <span className="req-tab-count">{outgoing.length}</span>}
          </button>
          <button className={`req-tab ${tab === 'accepted' ? 'active' : ''}`} onClick={() => setTab('accepted')}>
            Active Swaps
            {accepted.length > 0 && <span className="req-tab-count accepted">{accepted.length}</span>}
          </button>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
            <div className="spinner" />
          </div>
        ) : (
          <div className="requests-list">
            {tab === 'incoming' && (
              incoming.length === 0
                ? <div className="empty-state"><div className="icon">📬</div><h3>No incoming requests</h3><p>When someone wants to swap skills with you, it'll appear here.</p></div>
                : incoming.map(renderCard)
            )}
            {tab === 'outgoing' && (
              outgoing.length === 0
                ? <div className="empty-state"><div className="icon">📤</div><h3>No sent requests</h3><p>Browse members and send your first swap request.</p></div>
                : outgoing.map(renderCard)
            )}
            {tab === 'accepted' && (
              accepted.length === 0
                ? <div className="empty-state"><div className="icon">🤝</div><h3>No active swaps</h3><p>Accept incoming requests or wait for yours to be accepted.</p></div>
                : accepted.map(renderCard)
            )}
          </div>
        )}
      </div>
    </div>
  );
}