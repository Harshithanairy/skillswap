import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import RequestModal from '../components/RequestModal';
import './Profile.css';

const SKILL_SUGGESTIONS = [
  'JavaScript','React','Node.js','Python','TypeScript','Vue.js','Angular',
  'UI/UX Design','Figma','Graphic Design','Illustration','Motion Design',
  'Machine Learning','Data Analysis','TensorFlow','SQL','MongoDB',
  'iOS Development','Android','React Native','Flutter','Swift','Kotlin',
  'AWS','DevOps','Docker','Kubernetes','CI/CD','Linux',
  'Video Editing','Photography','After Effects','Premiere Pro',
  'Marketing','SEO','Copywriting','Public Speaking','Spanish','French',
  'Music Production','Guitar','Piano','Drawing','3D Modeling','Blender'
];

const AVAILABILITIES = ['Mornings', 'Evenings', 'Weekends', 'Weekdays', 'Flexible'];

export default function Profile() {
  const { id } = useParams();
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const isOwn = !id || id === user?.id;

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showRequest, setShowRequest] = useState(false);
  const [form, setForm] = useState({});
  const [skillInput, setSkillInput] = useState({ offered: '', wanted: '' });
  const [showSuggest, setShowSuggest] = useState({ offered: false, wanted: false });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        if (isOwn) {
          setProfile(user);
          setForm({ ...user });
        } else {
          const res = await axios.get(`/api/profile/${id}`);
          setProfile(res.data);
        }
      } catch {
        toast.error('Profile not found');
        navigate('/search');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [id, isOwn, user, navigate]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await axios.put('/api/profile', form);
      updateUser(res.data);
      setProfile(res.data);
      setEditing(false);
      toast.success('Profile updated!');
    } catch {
      toast.error('Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const addSkill = (type) => {
    const val = skillInput[type].trim();
    if (!val) return;
    const key = type === 'offered' ? 'skillsOffered' : 'skillsWanted';
    if (!form[key]?.includes(val)) {
      setForm(f => ({ ...f, [key]: [...(f[key] || []), val] }));
    }
    setSkillInput(s => ({ ...s, [type]: '' }));
    setShowSuggest(s => ({ ...s, [type]: false }));
  };

  const removeSkill = (type, skill) => {
    const key = type === 'offered' ? 'skillsOffered' : 'skillsWanted';
    setForm(f => ({ ...f, [key]: f[key].filter(s => s !== skill) }));
  };

  const filteredSuggestions = (type) => {
    const val = skillInput[type].toLowerCase();
    if (!val) return SKILL_SUGGESTIONS.slice(0, 8);
    return SKILL_SUGGESTIONS.filter(s => s.toLowerCase().includes(val)).slice(0, 6);
  };

  const initials = profile?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const stars = (r) => r > 0 ? '★'.repeat(Math.floor(r)) + (r % 1 >= 0.5 ? '½' : '') : '';

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;
  if (!profile) return null;

  return (
    <div className="profile-page">
      <div className="profile-inner">

        {/* Hero Card */}
        <div className="profile-hero animate-in">
          <div className="profile-hero-bg" />
          <div className="profile-hero-content">
            <div className="profile-avatar-wrap">
              <div className="avatar" style={{ width: 88, height: 88, fontSize: 28 }}>
                {profile.avatar
                  ? <img src={profile.avatar} alt={profile.name} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                  : initials}
              </div>
              {isOwn && editing && (
                <button className="avatar-edit-btn" onClick={() => {
                  const url = prompt('Enter avatar image URL:');
                  if (url) setForm(f => ({ ...f, avatar: url }));
                }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                </button>
              )}
            </div>

            <div className="profile-hero-info">
              {editing ? (
                <input className="form-input profile-name-input" value={form.name || ''} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              ) : (
                <h1 className="profile-name">{profile.name}</h1>
              )}

              {profile.rating > 0 && (
                <div className="profile-rating">
                  <span className="stars">{stars(profile.rating)}</span>
                  <span>{profile.rating.toFixed(1)} ({profile.reviewCount} reviews)</span>
                </div>
              )}

              <div className="profile-meta">
                {editing ? (
                  <input className="form-input" placeholder="Your location" value={form.location || ''} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} style={{ maxWidth: 220 }} />
                ) : profile.location && (
                  <span className="profile-meta-item">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                    {profile.location}
                  </span>
                )}
                <span className="profile-meta-item">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                  Joined {new Date(profile.joinedAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </span>
              </div>
            </div>

            <div className="profile-hero-actions">
              {isOwn ? (
                editing ? (
                  <>
                    <button className="btn btn-ghost" onClick={() => { setEditing(false); setForm({ ...profile }); }}>Cancel</button>
                    <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                      {saving ? 'Saving…' : 'Save Profile'}
                    </button>
                  </>
                ) : (
                  <button className="btn btn-secondary" onClick={() => setEditing(true)}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                    Edit Profile
                  </button>
                )
              ) : (
                <>
                  <button className="btn btn-secondary" onClick={() => navigate(`/chat`)}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                    Message
                  </button>
                  <button className="btn btn-primary" onClick={() => setShowRequest(true)}>
                    Request Swap
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="profile-body">
          {/* Bio */}
          <div className="profile-section animate-in animate-in-delay-1">
            <h3 className="section-title">About</h3>
            {editing ? (
              <textarea
                className="form-textarea"
                placeholder="Tell others about yourself, your experience, and what you're passionate about..."
                value={form.bio || ''}
                onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
              />
            ) : (
              <p className="profile-bio">{profile.bio || <span style={{ color: 'var(--text3)' }}>No bio yet.</span>}</p>
            )}
          </div>

          {/* Availability */}
          <div className="profile-section animate-in animate-in-delay-1">
            <h3 className="section-title">Availability</h3>
            {editing ? (
              <div className="avail-pills">
                {AVAILABILITIES.map(a => (
                  <button
                    key={a}
                    className={`avail-pill ${form.availability === a ? 'active' : ''}`}
                    onClick={() => setForm(f => ({ ...f, availability: a }))}
                    type="button"
                  >{a}</button>
                ))}
              </div>
            ) : (
              <div className="avail-display">
                <span className="avail-dot" />
                {profile.availability || 'Flexible'}
              </div>
            )}
          </div>

          {/* Skills */}
          <div className="profile-skills-grid animate-in animate-in-delay-2">
            {/* Skills Offered */}
            <div className="profile-section">
              <h3 className="section-title">
                <span className="section-dot offered" />
                Skills Offered
              </h3>
              <div className="skill-tags" style={{ gap: 8 }}>
                {(editing ? form.skillsOffered : profile.skillsOffered)?.map(s => (
                  <span key={s} className="tag offered skill-tag-lg">
                    {s}
                    {editing && (
                      <button className="tag-remove" onClick={() => removeSkill('offered', s)}>×</button>
                    )}
                  </span>
                ))}
                {(!editing && (!profile.skillsOffered || profile.skillsOffered.length === 0)) && (
                  <span style={{ color: 'var(--text3)', fontSize: 13 }}>No skills listed yet</span>
                )}
              </div>
              {editing && (
                <div className="skill-input-wrap">
                  <div style={{ position: 'relative' }}>
                    <input
                      className="form-input"
                      placeholder="Add a skill you can teach..."
                      value={skillInput.offered}
                      onChange={e => { setSkillInput(s => ({ ...s, offered: e.target.value })); setShowSuggest(s => ({ ...s, offered: true })); }}
                      onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSkill('offered'))}
                      onFocus={() => setShowSuggest(s => ({ ...s, offered: true }))}
                      onBlur={() => setTimeout(() => setShowSuggest(s => ({ ...s, offered: false })), 200)}
                    />
                    {showSuggest.offered && (
                      <div className="suggest-dropdown">
                        {filteredSuggestions('offered').map(s => (
                          <button key={s} className="suggest-item" onMouseDown={() => { setSkillInput(si => ({ ...si, offered: s })); addSkill('offered'); }}>{s}</button>
                        ))}
                      </div>
                    )}
                  </div>
                  <button className="btn btn-secondary btn-sm" onClick={() => addSkill('offered')}>Add</button>
                </div>
              )}
            </div>

            {/* Skills Wanted */}
            <div className="profile-section">
              <h3 className="section-title">
                <span className="section-dot wanted" />
                Skills Wanted
              </h3>
              <div className="skill-tags" style={{ gap: 8 }}>
                {(editing ? form.skillsWanted : profile.skillsWanted)?.map(s => (
                  <span key={s} className="tag wanted skill-tag-lg">
                    {s}
                    {editing && (
                      <button className="tag-remove" onClick={() => removeSkill('wanted', s)}>×</button>
                    )}
                  </span>
                ))}
                {(!editing && (!profile.skillsWanted || profile.skillsWanted.length === 0)) && (
                  <span style={{ color: 'var(--text3)', fontSize: 13 }}>No skills listed yet</span>
                )}
              </div>
              {editing && (
                <div className="skill-input-wrap">
                  <div style={{ position: 'relative' }}>
                    <input
                      className="form-input"
                      placeholder="Add a skill you want to learn..."
                      value={skillInput.wanted}
                      onChange={e => { setSkillInput(s => ({ ...s, wanted: e.target.value })); setShowSuggest(s => ({ ...s, wanted: true })); }}
                      onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSkill('wanted'))}
                      onFocus={() => setShowSuggest(s => ({ ...s, wanted: true }))}
                      onBlur={() => setTimeout(() => setShowSuggest(s => ({ ...s, wanted: false })), 200)}
                    />
                    {showSuggest.wanted && (
                      <div className="suggest-dropdown">
                        {filteredSuggestions('wanted').map(s => (
                          <button key={s} className="suggest-item" onMouseDown={() => { setSkillInput(si => ({ ...si, wanted: s })); addSkill('wanted'); }}>{s}</button>
                        ))}
                      </div>
                    )}
                  </div>
                  <button className="btn btn-secondary btn-sm" onClick={() => addSkill('wanted')}>Add</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showRequest && (
        <RequestModal
          targetUser={profile}
          onClose={() => setShowRequest(false)}
          onSuccess={() => navigate('/requests')}
        />
      )}
    </div>
  );
}