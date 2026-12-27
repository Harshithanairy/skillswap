import React from 'react';
import { useNavigate } from 'react-router-dom';
import './UserCard.css';

export default function UserCard({ user, onRequest }) {
  const navigate = useNavigate();
  const initials = user.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const stars = (rating) => {
    const full = Math.floor(rating);
    const half = rating % 1 >= 0.5;
    return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(5 - full - (half ? 1 : 0));
  };

  return (
    <div className="user-card animate-in">
      <div className="user-card-header">
        <div className="user-card-avatar avatar" style={{ width: 56, height: 56, fontSize: 18 }}>
          {user.avatar
            ? <img src={user.avatar} alt={user.name} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
            : initials}
        </div>
        <div className="user-card-info">
          <h3 className="user-card-name">{user.name}</h3>
          <div className="user-card-location">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="12" height="12"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
            {user.location || 'Remote'}
          </div>
        </div>
        {user.rating > 0 && (
          <div className="user-card-rating">
            <span className="stars">{stars(user.rating)}</span>
            <span className="rating-num">{user.rating.toFixed(1)}</span>
          </div>
        )}
      </div>

      {user.bio && <p className="user-card-bio">{user.bio.length > 100 ? user.bio.slice(0, 100) + '…' : user.bio}</p>}

      <div className="user-card-skills">
        <div className="skill-group">
          <span className="skill-label">Offers</span>
          <div className="skill-tags">
            {user.skillsOffered?.slice(0, 3).map(s => (
              <span key={s} className="tag offered">{s}</span>
            ))}
            {user.skillsOffered?.length > 3 && <span className="tag">+{user.skillsOffered.length - 3}</span>}
          </div>
        </div>
        <div className="skill-group">
          <span className="skill-label">Wants</span>
          <div className="skill-tags">
            {user.skillsWanted?.slice(0, 3).map(s => (
              <span key={s} className="tag wanted">{s}</span>
            ))}
            {user.skillsWanted?.length > 3 && <span className="tag">+{user.skillsWanted.length - 3}</span>}
          </div>
        </div>
      </div>

      <div className="user-card-footer">
        <div className="availability-pill">
          <span className="avail-dot" />
          {user.availability || 'Flexible'}
        </div>
        <div className="user-card-actions">
          <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/profile/${user.id}`)}>View</button>
          {onRequest && (
            <button className="btn btn-primary btn-sm" onClick={() => onRequest(user)}>
              Request Swap
            </button>
          )}
        </div>
      </div>
    </div>
  );
}