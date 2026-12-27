import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import './RequestModal.css';

export default function RequestModal({ targetUser, onClose, onSuccess }) {
  const { user } = useAuth();
  const [mySkill, setMySkill] = useState('');
  const [theirSkill, setTheirSkill] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!mySkill || !theirSkill) return toast.error('Please select skills to swap');
    setLoading(true);
    try {
      await axios.post('/api/requests', {
        toUserId: targetUser.id,
        mySkill,
        theirSkill,
        message
      });
      toast.success('Swap request sent!');
      onSuccess?.();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to send request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>Request Skill Swap</h2>
            <p>with <strong>{targetUser.name}</strong></p>
          </div>
          <button className="modal-close" onClick={onClose}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <div className="swap-preview">
          <div className="swap-side">
            <div className="avatar" style={{ width: 44, height: 44, fontSize: 14 }}>
              {user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </div>
            <span>{user?.name?.split(' ')[0]}</span>
          </div>
          <div className="swap-arrow">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20"><path d="M7 16V4m0 0L3 8m4-4 4 4"/><path d="M17 8v12m0 0 4-4m-4 4-4-4"/></svg>
          </div>
          <div className="swap-side">
            <div className="avatar" style={{ width: 44, height: 44, fontSize: 14 }}>
              {targetUser.name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </div>
            <span>{targetUser.name?.split(' ')[0]}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label className="form-label">Skill you'll teach</label>
            <select
              className="form-select"
              value={mySkill}
              onChange={e => setMySkill(e.target.value)}
            >
              <option value="">Choose your skill...</option>
              {user?.skillsOffered?.map(s => <option key={s} value={s}>{s}</option>)}
              <option value="__custom">Custom skill...</option>
            </select>
            {mySkill === '__custom' && (
              <input
                className="form-input"
                placeholder="Enter your skill"
                onChange={e => setMySkill(e.target.value === '__custom' ? '' : e.target.value)}
              />
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Skill you want to learn</label>
            <select
              className="form-select"
              value={theirSkill}
              onChange={e => setTheirSkill(e.target.value)}
            >
              <option value="">Choose their skill...</option>
              {targetUser.skillsOffered?.map(s => <option key={s} value={s}>{s}</option>)}
              <option value="__custom">Custom skill...</option>
            </select>
            {theirSkill === '__custom' && (
              <input
                className="form-input"
                placeholder="Enter skill name"
                onChange={e => setTheirSkill(e.target.value === '__custom' ? '' : e.target.value)}
              />
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Message <span style={{ color: 'var(--text3)' }}>(optional)</span></label>
            <textarea
              className="form-textarea"
              placeholder={`Hi ${targetUser.name?.split(' ')[0]}, I'd love to swap skills with you...`}
              value={message}
              onChange={e => setMessage(e.target.value)}
              style={{ minHeight: 80 }}
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Sending…' : 'Send Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}