import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import './Notifications.css';

const TYPE_ICONS = {
  reminder: '⏰',
  urgent: '🚨',
  default: '🔔',
};

export default function Notifications() {
  const navigate = useNavigate();
  const [notifs, setNotifs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all | unread

  const fetchNotifs = useCallback(async () => {
    try {
      const res = await axios.get('/api/notifications');
      setNotifs(res.data);
    } catch { toast.error('Failed to load notifications'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchNotifs(); }, [fetchNotifs]);

  const markRead = async (id) => {
    await axios.put(`/api/notifications/${id}/read`);
    setNotifs(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllRead = async () => {
    await axios.put('/api/notifications/read-all');
    setNotifs(prev => prev.map(n => ({ ...n, read: true })));
    toast.success('All marked as read');
  };

  const deleteNotif = async (e, id) => {
    e.stopPropagation();
    await axios.delete(`/api/notifications/${id}`);
    setNotifs(prev => prev.filter(n => n.id !== id));
  };

  const handleClick = async (n) => {
    if (!n.read) await markRead(n.id);
    if (n.link) navigate(n.link);
  };

  const timeAgo = (date) => {
    const diff = Date.now() - new Date(date);
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins} minute${mins > 1 ? 's' : ''} ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs} hour${hrs > 1 ? 's' : ''} ago`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`;
    return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const formatDateGroup = (dateStr) => {
    const d = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);
    if (d.toDateString() === today.toDateString()) return 'Today';
    if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  };

  const filtered = filter === 'unread' ? notifs.filter(n => !n.read) : notifs;

  // Group by date
  const grouped = filtered.reduce((g, n) => {
    const key = formatDateGroup(n.createdAt);
    if (!g[key]) g[key] = [];
    g[key].push(n);
    return g;
  }, {});

  const unreadCount = notifs.filter(n => !n.read).length;

  return (
    <div className="notifs-page">
      <div className="notifs-inner">

        <div className="notifs-header animate-in">
          <div>
            <h1>
              Notifications
              {unreadCount > 0 && <span className="unread-count-badge">{unreadCount} new</span>}
            </h1>
            <p>Stay updated on your sessions, requests and messages</p>
          </div>
          {unreadCount > 0 && (
            <button className="btn btn-secondary" onClick={markAllRead}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15"><polyline points="20 6 9 17 4 12"/></svg>
              Mark all read
            </button>
          )}
        </div>

        {/* Filter pills */}
        <div className="notif-filters animate-in animate-in-delay-1">
          <button className={`filter-pill ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
            All <span>{notifs.length}</span>
          </button>
          <button className={`filter-pill ${filter === 'unread' ? 'active' : ''}`} onClick={() => setFilter('unread')}>
            Unread <span>{unreadCount}</span>
          </button>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
            <div className="spinner" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state animate-in">
            <div className="icon">🔔</div>
            <h3>{filter === 'unread' ? 'All caught up!' : 'No notifications yet'}</h3>
            <p>{filter === 'unread' ? 'You have no unread notifications' : "Activity from requests, sessions and messages will appear here"}</p>
          </div>
        ) : (
          <div className="notifs-list">
            {Object.entries(grouped).map(([date, items]) => (
              <div key={date} className="notif-group animate-in">
                <div className="notif-group-label">{date}</div>
                {items.map(n => (
                  <div key={n.id} className={`notif-row ${n.read ? '' : 'unread'}`} onClick={() => handleClick(n)}>
                    <div className="notif-row-icon">
                      {TYPE_ICONS[n.type] || TYPE_ICONS.default}
                    </div>
                    <div className="notif-row-body">
                      <div className="notif-row-title">{n.title}</div>
                      <div className="notif-row-msg">{n.message}</div>
                      <div className="notif-row-time">{timeAgo(n.createdAt)}</div>
                    </div>
                    <div className="notif-row-right">
                      {!n.read && <span className="unread-dot" />}
                      <button className="delete-notif-btn" onClick={(e) => deleteNotif(e, n.id)} title="Dismiss">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}