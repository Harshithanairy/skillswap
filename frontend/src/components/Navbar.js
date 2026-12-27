import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { io } from 'socket.io-client';
import axios from 'axios';
import './Navbar.css';

// ── SwapIQ Logo ──
function SwapIQLogo({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M20 3L35 11.5V28.5L20 37L5 28.5V11.5L20 3Z" fill="url(#lg1)" opacity="0.15"/>
      <path d="M20 3L35 11.5V28.5L20 37L5 28.5V11.5L20 3Z" stroke="url(#lg1)" strokeWidth="1.5" fill="none"/>
      <path d="M13 17L19 13V15.5H27V17H19V19.5L13 17Z" fill="url(#lg1)"/>
      <path d="M27 23L21 27V24.5H13V23H21V20.5L27 23Z" fill="url(#lg2)"/>
      <circle cx="20" cy="20" r="2" fill="white" opacity="0.6"/>
      <defs>
        <linearGradient id="lg1" x1="5" y1="3" x2="35" y2="37" gradientUnits="userSpaceOnUse">
          <stop stopColor="#c4b5fd"/><stop offset="1" stopColor="#7c6ffe"/>
        </linearGradient>
        <linearGradient id="lg2" x1="5" y1="3" x2="35" y2="37" gradientUnits="userSpaceOnUse">
          <stop stopColor="#06d6a0"/><stop offset="1" stopColor="#7c6ffe"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const [unreadMsgs, setUnreadMsgs] = useState(0);
  const [pendingReqs, setPendingReqs] = useState(0);
  const [unreadNotifs, setUnreadNotifs] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [recentNotifs, setRecentNotifs] = useState([]);
  const socketRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    if (!user) return;
    const fetchCounts = async () => {
      try {
        const [convRes, reqRes, notifRes] = await Promise.all([
          axios.get('/api/conversations'),
          axios.get('/api/requests'),
          axios.get('/api/notifications'),
        ]);
        setUnreadMsgs(convRes.data.reduce((s, c) => s + (c.unreadCount || 0), 0));
        setPendingReqs(reqRes.data.filter(r => r.toUserId === user.id && r.status === 'pending').length);
        const notifs = notifRes.data;
        setUnreadNotifs(notifs.filter(n => !n.read).length);
        setRecentNotifs(notifs.slice(0, 5));
      } catch {}
    };
    fetchCounts();
    const interval = setInterval(fetchCounts, 15000);

    socketRef.current = io('http://localhost:5000');
    socketRef.current.emit('authenticate', user.id);
    socketRef.current.on('notification', (notif) => {
      setUnreadNotifs(c => c + 1);
      setRecentNotifs(prev => [notif, ...prev].slice(0, 5));
      if (Notification.permission === 'granted') {
        new Notification(notif.title, { body: notif.message });
      }
    });
    if (Notification.permission === 'default') Notification.requestPermission();
    return () => { clearInterval(interval); socketRef.current?.disconnect(); };
  }, [user]);

  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => { logout(); navigate('/login'); };
  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const markAllRead = async () => {
    try {
      await axios.put('/api/notifications/read-all');
      setUnreadNotifs(0);
      setRecentNotifs(prev => prev.map(n => ({ ...n, read: true })));
    } catch {}
  };

  const timeAgo = (date) => {
    const diff = Date.now() - new Date(date);
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">

        {/* Logo */}
        <NavLink to="/search" className="navbar-logo">
          <div className="logo-icon-wrap"><SwapIQLogo size={28} /></div>
          <div className="logo-text-wrap">
            <span className="logo-name">SwapIQ</span>
            <span className="logo-tagline">Trade · Learn · Grow</span>
          </div>
        </NavLink>

        {/* Nav links */}
        <div className="navbar-links">
          <NavLink to="/search" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            Discover
          </NavLink>
          <NavLink to="/requests" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            Requests
            {pendingReqs > 0 && <span className="badge">{pendingReqs}</span>}
          </NavLink>
          <NavLink to="/chat" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            Messages
            {unreadMsgs > 0 && <span className="badge">{unreadMsgs}</span>}
          </NavLink>
          <NavLink to="/games" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M12 12h.01M7.5 12h.01M16.5 12h.01"/></svg>
            Games
          </NavLink>
          <NavLink to="/video-call" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>
            Video
          </NavLink>
        </div>

        {/* Right */}
        <div className="navbar-right">

          {/* 🌓 Theme Toggle */}
          <button className="theme-toggle-btn" onClick={toggle} title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
            {theme === 'dark' ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                <circle cx="12" cy="12" r="5"/>
                <line x1="12" y1="1" x2="12" y2="3"/>
                <line x1="12" y1="21" x2="12" y2="23"/>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                <line x1="1" y1="12" x2="3" y2="12"/>
                <line x1="21" y1="12" x2="23" y2="12"/>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
              </svg>
            )}
            <span className="theme-label">{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>

          {/* Bell */}
          <div className="notif-wrap" ref={notifRef}>
            <button className={`bell-btn ${unreadNotifs > 0 ? 'has-notif' : ''}`} onClick={() => setNotifOpen(o => !o)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="19" height="19">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
              </svg>
              {unreadNotifs > 0 && <span className="bell-badge">{unreadNotifs > 9 ? '9+' : unreadNotifs}</span>}
            </button>

            {notifOpen && (
              <div className="notif-dropdown">
                <div className="notif-dropdown-header">
                  <span>Notifications</span>
                  {unreadNotifs > 0 && <button className="mark-all-btn" onClick={markAllRead}>Mark all read</button>}
                </div>
                <div className="notif-list">
                  {recentNotifs.length === 0 ? (
                    <div className="notif-empty"><span>🔔</span><p>No notifications yet</p></div>
                  ) : (
                    recentNotifs.map(n => (
                      <div key={n.id} className={`notif-item ${n.read ? '' : 'unread'}`}
                        onClick={() => { navigate(n.link || '/notifications'); setNotifOpen(false); }}>
                        <div className="notif-dot" />
                        <div className="notif-content">
                          <div className="notif-title">{n.title}</div>
                          <div className="notif-msg">{n.message}</div>
                          <div className="notif-time">{timeAgo(n.createdAt)}</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <div className="notif-footer" onClick={() => { navigate('/notifications'); setNotifOpen(false); }}>
                  View all notifications →
                </div>
              </div>
            )}
          </div>

          {/* Avatar */}
          <div className="avatar-menu" onClick={() => setMenuOpen(!menuOpen)}>
            <div className="avatar" style={{ width: 36, height: 36, fontSize: 13 }}>
              {user?.avatar
                ? <img src={user.avatar} alt={user.name} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                : initials}
            </div>
            <span className="avatar-name">{user?.name?.split(' ')[0]}</span>
            <svg className={`chevron ${menuOpen ? 'open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="13" height="13"><path d="m6 9 6 6 6-6"/></svg>
          </div>

          {menuOpen && (
            <div className="dropdown-menu" onClick={() => setMenuOpen(false)}>
              <NavLink to="/profile" className="dropdown-item">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                My Profile
              </NavLink>
              <NavLink to="/notifications" className="dropdown-item">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
                Notifications
                {unreadNotifs > 0 && <span className="badge" style={{ marginLeft: 'auto' }}>{unreadNotifs}</span>}
              </NavLink>
              <div className="dropdown-divider" />
              {/* Theme toggle in dropdown too */}
              <button className="dropdown-item" onClick={toggle}>
                {theme === 'dark'
                  ? <><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/></svg> Switch to Light Mode</>
                  : <><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg> Switch to Dark Mode</>
                }
              </button>
              <div className="dropdown-divider" />
              <button className="dropdown-item danger" onClick={handleLogout}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}