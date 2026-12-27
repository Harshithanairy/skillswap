import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import './Auth.css';
import './AuthExtra.css';

function SwapIQLogo() {
  return (
    <svg width="48" height="48" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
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

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post('/api/auth/login', form);
      login(res.data.token, res.data.user);
      toast.success(`Welcome back, ${res.data.user.name}!`);
      navigate('/search');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed');
    } finally { setLoading(false); }
  };

  const fillDemo = () => {
    setForm({ email: 'alex@example.com', password: 'password123' });
    toast('Demo credentials filled!', { icon: '🔑' });
  };

  return (
    <div className="auth-page">
      <div className="auth-bg">
        <div className="auth-orb orb1" />
        <div className="auth-orb orb2" />
        <div className="auth-orb orb3" />
      </div>

      <div className="auth-container animate-in">
        <div className="auth-brand">
          <SwapIQLogo />
          <h1>SwapIQ</h1>
          <p>Trade skills. Grow smarter. Together.</p>
        </div>

        <div className="auth-card">
          <div className="auth-card-header">
            <h2>Welcome Back</h2>
            <p>Sign in to continue your skill journey</p>
          </div>

          <div className="demo-banner" onClick={fillDemo}>
            <span>🎯</span>
            <div>
              <strong>Try the demo</strong>
              <span>Click to fill demo credentials</span>
            </div>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><path d="m9 18 6-6-6-6"/></svg>
          </div>

          <form onSubmit={handleSubmit} className="auth-form" style={{ marginTop: 20 }}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input type="email" className="form-input" placeholder="you@example.com"
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input type="password" className="form-input" placeholder="Your password"
                value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
            </div>
            <button type="submit" className="btn btn-primary auth-btn" disabled={loading}>
              {loading ? <><span className="btn-spinner" /> Signing in…</> : 'Sign In →'}
            </button>
          </form>

          <div className="auth-footer">
            Don't have an account? <Link to="/signup">Create one free</Link>
          </div>
        </div>

        <div className="auth-features">
          {['🔄 Swap skills peer-to-peer', '💬 Real-time messaging', '🎮 Learn through games'].map(f => (
            <div key={f} className="auth-feature">{f}</div>
          ))}
        </div>
      </div>
    </div>
  );
}