import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import UserCard from '../components/UserCard';
import RequestModal from '../components/RequestModal';
import './Search.css';

const CATEGORIES = ['All', 'Development', 'Design', 'Data', 'Mobile', 'DevOps', 'Creative', 'Marketing'];
const SKILL_MAP = {
  Development: ['JavaScript', 'React', 'Node.js', 'Python', 'TypeScript'],
  Design: ['UI/UX Design', 'Figma', 'Graphic Design', 'Illustration'],
  Data: ['Machine Learning', 'Data Analysis', 'Python', 'SQL'],
  Mobile: ['iOS Development', 'Android', 'React Native', 'Flutter'],
  DevOps: ['AWS', 'Docker', 'Kubernetes', 'CI/CD'],
  Creative: ['Video Editing', 'Motion Design', 'Photography', 'After Effects'],
  Marketing: ['SEO', 'Copywriting', 'Marketing'],
};

export default function Search() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [availability, setAvailability] = useState('All');
  const [requestTarget, setRequestTarget] = useState(null);
  const [total, setTotal] = useState(0);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query) params.set('q', query);
      if (category !== 'All' && SKILL_MAP[category]) {
        params.set('skill', SKILL_MAP[category][0]);
      }
      if (availability !== 'All') params.set('availability', availability);

      const res = await axios.get(`/api/users/search?${params}`);
      setUsers(res.data);
      setTotal(res.data.length);
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [query, category, availability]);

  useEffect(() => {
    const timer = setTimeout(fetchUsers, 300);
    return () => clearTimeout(timer);
  }, [fetchUsers]);

  return (
    <div className="search-page">
      <div className="search-inner">

        {/* Header */}
        <div className="search-header animate-in">
          <div>
            <h1>Discover Skill Swappers</h1>
            <p>Find people to exchange skills with. <span className="count-badge">{total} members</span></p>
          </div>
        </div>

        {/* Search bar */}
        <div className="search-bar-wrap animate-in animate-in-delay-1">
          <div className="search-bar">
            <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            <input
              className="search-input"
              placeholder="Search by name, skill, or location…"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
            {query && (
              <button className="search-clear" onClick={() => setQuery('')}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            )}
          </div>

          <select
            className="form-select filter-select"
            value={availability}
            onChange={e => setAvailability(e.target.value)}
          >
            <option value="All">Any time</option>
            {['Mornings', 'Evenings', 'Weekends', 'Weekdays', 'Flexible'].map(a => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        </div>

        {/* Categories */}
        <div className="category-pills animate-in animate-in-delay-2">
          {CATEGORIES.map(c => (
            <button
              key={c}
              className={`category-pill ${category === c ? 'active' : ''}`}
              onClick={() => setCategory(c)}
            >{c}</button>
          ))}
        </div>

        {/* Results */}
        {loading ? (
          <div className="search-loading">
            <div className="spinner" />
          </div>
        ) : users.length === 0 ? (
          <div className="empty-state">
            <div className="icon">🔍</div>
            <h3>No matches found</h3>
            <p>Try a different search term or adjust your filters</p>
          </div>
        ) : (
          <div className="users-grid">
            {users.map((u, i) => (
              <div key={u.id} style={{ animationDelay: `${i * 0.06}s` }}>
                <UserCard
                  user={u}
                  onRequest={() => setRequestTarget(u)}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {requestTarget && (
        <RequestModal
          targetUser={requestTarget}
          onClose={() => setRequestTarget(null)}
        />
      )}
    </div>
  );
}