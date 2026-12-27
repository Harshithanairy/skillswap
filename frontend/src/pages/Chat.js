import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import './Chat.css';

export default function Chat() {
  const { id: paramId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [conversations, setConversations] = useState([]);
  const [activeConvo, setActiveConvo] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [msgLoading, setMsgLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [typingTimeout, setTypingTimeout] = useState(null);
  const [recording, setRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlobs, setAudioBlobs] = useState({});
  const [playingId, setPlayingId] = useState(null);
  const [hoveredMsg, setHoveredMsg] = useState(null); // for showing delete button

  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const recordingChunksRef = useRef([]);
  const recordingTimerRef = useRef(null);
  const audioRefs = useRef({});
  const activeConvoRef = useRef(null);

  useEffect(() => { activeConvoRef.current = activeConvo; }, [activeConvo]);

  // ── Socket ──
  useEffect(() => {
    if (!user) return;
    socketRef.current = io('http://localhost:5000');
    socketRef.current.emit('authenticate', user.id);

    socketRef.current.on('new_message', (msg) => {
      setMessages(prev => {
        if (prev.find(m => m.id === msg.id)) return prev;
        if (activeConvoRef.current && msg.conversationId !== activeConvoRef.current.id) return prev;
        return [...prev, msg];
      });
      setConversations(prev => prev.map(c =>
        c.id === msg.conversationId
          ? { ...c, lastMessage: msg, unreadCount: (c.unreadCount || 0) + (msg.senderId !== user.id ? 1 : 0) }
          : c
      ));
    });

    socketRef.current.on('message_sent', (msg) => {
      setMessages(prev => prev.find(m => m.id === msg.id) ? prev : [...prev, msg]);
      setConversations(prev => prev.map(c =>
        c.id === msg.conversationId ? { ...c, lastMessage: msg } : c
      ));
    });

    socketRef.current.on('message_deleted', ({ messageId }) => {
      setMessages(prev => prev.filter(m => m.id !== messageId));
    });

    socketRef.current.on('message_error', (err) => toast.error('Message failed: ' + (err?.error || 'Unknown')));
    socketRef.current.on('user_typing', ({ isTyping: t }) => setIsTyping(t));

    return () => socketRef.current?.disconnect();
  }, [user]);

  // ── Fetch convos ──
  const fetchConversations = useCallback(async () => {
    try {
      const res = await axios.get('/api/conversations');
      setConversations(res.data);
    } catch { toast.error('Could not load conversations'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchConversations(); }, [fetchConversations]);

  useEffect(() => {
    if (paramId && conversations.length > 0 && !activeConvo) {
      const found = conversations.find(c => c.id === paramId);
      if (found) selectConvo(found);
    }
  }, [paramId, conversations]);

  // ── Select convo ──
  const selectConvo = async (convo) => {
    setActiveConvo(convo);
    activeConvoRef.current = convo;
    setMessages([]);
    setMsgLoading(true);
    navigate(`/chat/${convo.id}`, { replace: true });
    try {
      const res = await axios.get(`/api/conversations/${convo.id}/messages`);
      setMessages(Array.isArray(res.data) ? res.data : []);
      setConversations(prev => prev.map(c => c.id === convo.id ? { ...c, unreadCount: 0 } : c));
    } catch { toast.error('Failed to load messages'); setMessages([]); }
    finally { setMsgLoading(false); }
  };

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  // ── Send message ──
  const sendMessage = () => {
    const content = input.trim();
    if (!content || !activeConvo || !socketRef.current) return;
    setInput('');
    socketRef.current.emit('send_message', {
      conversationId: activeConvo.id,
      content,
      toUserId: activeConvo.otherUser?.id
    });
    if (typingTimeout) clearTimeout(typingTimeout);
    socketRef.current.emit('typing', { conversationId: activeConvo.id, toUserId: activeConvo.otherUser?.id, isTyping: false });
  };

  const handleKeyDown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } };

  const handleInputChange = (e) => {
    setInput(e.target.value);
    if (!activeConvo || !socketRef.current) return;
    socketRef.current.emit('typing', { conversationId: activeConvo.id, toUserId: activeConvo.otherUser?.id, isTyping: true });
    if (typingTimeout) clearTimeout(typingTimeout);
    const t = setTimeout(() => socketRef.current?.emit('typing', { conversationId: activeConvo.id, toUserId: activeConvo.otherUser?.id, isTyping: false }), 2000);
    setTypingTimeout(t);
  };

  // ── DELETE MESSAGE ──
  const deleteMessage = (msgId) => {
    if (!socketRef.current) return;
    // Remove locally immediately
    setMessages(prev => prev.filter(m => m.id !== msgId));
    // Tell other user via socket
    socketRef.current.emit('delete_message', {
      messageId: msgId,
      conversationId: activeConvo.id,
      toUserId: activeConvo.otherUser?.id
    });
    toast.success('Message deleted');
  };

  // ── Voice recording ──
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      recordingChunksRef.current = [];
      mr.ondataavailable = e => recordingChunksRef.current.push(e.data);
      mr.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        const blob = new Blob(recordingChunksRef.current, { type: 'audio/webm' });
        sendVoiceMessage(blob);
      };
      mr.start();
      mediaRecorderRef.current = mr;
      setRecording(true);
      setRecordingTime(0);
      recordingTimerRef.current = setInterval(() => setRecordingTime(t => t + 1), 1000);
    } catch { toast.error('Microphone access denied'); }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      clearInterval(recordingTimerRef.current);
      setRecordingTime(0);
    }
  };

  const cancelRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.ondataavailable = null;
      mediaRecorderRef.current.onstop = null;
      mediaRecorderRef.current.stop();
      setRecording(false);
      clearInterval(recordingTimerRef.current);
      setRecordingTime(0);
    }
  };

  const sendVoiceMessage = (blob) => {
    if (!activeConvo || !socketRef.current) return;
    const url = URL.createObjectURL(blob);
    const msgId = 'voice_' + Date.now();
    setAudioBlobs(prev => ({ ...prev, [msgId]: url }));
    socketRef.current.emit('send_message', {
      conversationId: activeConvo.id,
      content: `[voice:${msgId}]`,
      toUserId: activeConvo.otherUser?.id
    });
    toast.success('Voice message sent!');
  };

  const toggleAudio = (voiceId) => {
    const url = audioBlobs[voiceId];
    if (!url) { toast.error('Audio not available in this session'); return; }
    if (!audioRefs.current[voiceId]) {
      audioRefs.current[voiceId] = new Audio(url);
      audioRefs.current[voiceId].onended = () => setPlayingId(null);
    }
    if (playingId === voiceId) {
      audioRefs.current[voiceId].pause();
      audioRefs.current[voiceId].currentTime = 0;
      setPlayingId(null);
    } else {
      Object.values(audioRefs.current).forEach(a => { a.pause(); a.currentTime = 0; });
      audioRefs.current[voiceId].play();
      setPlayingId(voiceId);
    }
  };

  const isVoiceMessage = (content) => content?.startsWith('[voice:');
  const getVoiceId = (content) => content?.slice(7, -1);
  const formatTime = (dateStr) => new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const formatRec = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  const formatDate = (dateStr) => {
    const d = new Date(dateStr), today = new Date();
    if (d.toDateString() === today.toDateString()) return 'Today';
    const y = new Date(today); y.setDate(today.getDate() - 1);
    if (d.toDateString() === y.toDateString()) return 'Yesterday';
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  const groupedMessages = messages.reduce((g, msg) => {
    const date = formatDate(msg.createdAt);
    if (!g[date]) g[date] = [];
    g[date].push(msg);
    return g;
  }, {});

  const initials = (name) => name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  const totalUnread = conversations.reduce((s, c) => s + (c.unreadCount || 0), 0);

  return (
    <div className="chat-page">
      {/* ── Sidebar ── */}
      <div className="chat-sidebar">
        <div className="chat-sidebar-header">
          <h2>Messages</h2>
          {totalUnread > 0 && <span className="badge">{totalUnread}</span>}
        </div>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><div className="spinner" /></div>
        ) : conversations.length === 0 ? (
          <div className="chat-empty-sidebar">
            <div style={{ fontSize: 36 }}>💬</div>
            <p>No conversations yet</p>
            <button className="btn btn-primary btn-sm" onClick={() => navigate('/requests')}>View Requests</button>
          </div>
        ) : (
          <div className="chat-list">
            {conversations.map(c => (
              <div key={c.id} className={`chat-list-item ${activeConvo?.id === c.id ? 'active' : ''}`} onClick={() => selectConvo(c)}>
                <div className="avatar" style={{ width: 44, height: 44, fontSize: 14, flexShrink: 0 }}>
                  {c.otherUser?.avatar
                    ? <img src={c.otherUser.avatar} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                    : initials(c.otherUser?.name || '?')}
                </div>
                <div className="chat-list-info">
                  <div className="chat-list-top">
                    <span className="chat-list-name">{c.otherUser?.name}</span>
                    {c.lastMessage && <span className="chat-list-time">{formatTime(c.lastMessage.createdAt)}</span>}
                  </div>
                  <div className="chat-list-preview">
                    {c.lastMessage
                      ? isVoiceMessage(c.lastMessage.content) ? '🎤 Voice message'
                        : (c.lastMessage.senderId === user?.id ? 'You: ' : '') + c.lastMessage.content.slice(0, 40) + (c.lastMessage.content.length > 40 ? '…' : '')
                      : 'Start the conversation!'}
                  </div>
                </div>
                {c.unreadCount > 0 && <span className="badge">{c.unreadCount}</span>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Main ── */}
      <div className="chat-main">
        {!activeConvo ? (
          <div className="chat-no-select">
            <div className="chat-no-select-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="48" height="48"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            </div>
            <h3>Select a conversation</h3>
            <p>Choose from the left to start messaging</p>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="chat-header">
              <div className="chat-header-user" onClick={() => navigate(`/profile/${activeConvo.otherUser?.id}`)}>
                <div className="online-wrap">
                  <div className="avatar" style={{ width: 40, height: 40, fontSize: 13 }}>
                    {activeConvo.otherUser?.avatar
                      ? <img src={activeConvo.otherUser.avatar} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                      : initials(activeConvo.otherUser?.name || '?')}
                  </div>
                  <span className="online-dot" />
                </div>
                <div>
                  <div className="chat-header-name">{activeConvo.otherUser?.name}</div>
                  <div className="chat-header-status">{isTyping ? <span className="typing-indicator">Typing…</span> : 'Active now'}</div>
                </div>
              </div>
              <div className="chat-header-actions">
                <button className="btn btn-ghost btn-sm" onClick={() => navigate('/video-call')}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>
                  Video Call
                </button>
                <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/profile/${activeConvo.otherUser?.id}`)}>View Profile</button>
              </div>
            </div>

            {/* Messages */}
            <div className="chat-messages">
              {msgLoading ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><div className="spinner" /></div>
              ) : messages.length === 0 ? (
                <div className="chat-start">
                  <div className="avatar" style={{ width: 64, height: 64, fontSize: 20 }}>{initials(activeConvo.otherUser?.name || '?')}</div>
                  <h3>Start the conversation</h3>
                  <p>Send a message or 🎤 record a voice note!</p>
                </div>
              ) : (
                Object.entries(groupedMessages).map(([date, msgs]) => (
                  <div key={date}>
                    <div className="date-divider"><span>{date}</span></div>
                    {msgs.map((msg, i) => {
                      const isMine = msg.senderId === user?.id;
                      const showAvatar = !isMine && (i === 0 || msgs[i - 1]?.senderId !== msg.senderId);
                      const isVoice = isVoiceMessage(msg.content);
                      const voiceId = isVoice ? getVoiceId(msg.content) : null;

                      return (
                        <div
                          key={msg.id}
                          className={`message-row ${isMine ? 'mine' : 'theirs'}`}
                          onMouseEnter={() => setHoveredMsg(msg.id)}
                          onMouseLeave={() => setHoveredMsg(null)}
                        >
                          {!isMine && (
                            <div className="msg-avatar">
                              {showAvatar
                                ? <div className="avatar" style={{ width: 28, height: 28, fontSize: 10 }}>{initials(activeConvo.otherUser?.name || '?')}</div>
                                : <div style={{ width: 28 }} />}
                            </div>
                          )}
                          <div className="message-bubble-wrap">
                            {/* DELETE BUTTON — only on MY messages, on hover */}
                            {isMine && hoveredMsg === msg.id && (
                              <button
                                className="msg-delete-btn"
                                onClick={() => deleteMessage(msg.id)}
                                title="Delete message"
                              >
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="13" height="13">
                                  <polyline points="3 6 5 6 21 6"/>
                                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                                  <path d="M10 11v6M14 11v6"/>
                                  <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
                                </svg>
                              </button>
                            )}
                            {isVoice ? (
                              <div className={`voice-bubble ${isMine ? 'mine' : 'theirs'}`}>
                                <button className="voice-play-btn" onClick={() => toggleAudio(voiceId)}>
                                  {playingId === voiceId
                                    ? <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
                                    : <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14"><polygon points="5 3 19 12 5 21 5 3"/></svg>}
                                </button>
                                <div className="voice-waveform">
                                  {[...Array(16)].map((_, i) => (
                                    <div key={i} className={`wave-bar ${playingId === voiceId ? 'playing' : ''}`}
                                      style={{ height: `${20 + Math.sin(i) * 15 + 15}px`, animationDelay: `${i * 0.07}s` }} />
                                  ))}
                                </div>
                                <span style={{ fontSize: 12 }}>🎤</span>
                              </div>
                            ) : (
                              <div className={`message-bubble ${isMine ? 'mine' : 'theirs'}`}>{msg.content}</div>
                            )}
                            <div className="message-time">{formatTime(msg.createdAt)}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))
              )}
              {isTyping && (
                <div className="message-row theirs">
                  <div className="msg-avatar">
                    <div className="avatar" style={{ width: 28, height: 28, fontSize: 10 }}>{initials(activeConvo.otherUser?.name || '?')}</div>
                  </div>
                  <div className="typing-bubble"><span /><span /><span /></div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="chat-input-area">
              {recording ? (
                <div className="recording-bar">
                  <div className="rec-indicator"><span className="rec-dot" />Recording {formatRec(recordingTime)}</div>
                  <div className="rec-wave">{[...Array(12)].map((_, i) => <div key={i} className="wave-bar playing" style={{ animationDelay: `${i * 0.08}s` }} />)}</div>
                  <div className="rec-actions">
                    <button className="btn btn-danger btn-sm" onClick={cancelRecording}>Cancel</button>
                    <button className="btn btn-success btn-sm" onClick={stopRecording}>
                      <svg viewBox="0 0 24 24" fill="currentColor" width="12" height="12"><rect x="6" y="6" width="12" height="12"/></svg>
                      Send
                    </button>
                  </div>
                </div>
              ) : (
                <div className="chat-input-wrap">
                  <button className="voice-record-btn" onClick={startRecording} title="Record voice message">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                      <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
                      <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                      <line x1="12" y1="19" x2="12" y2="23"/>
                      <line x1="8" y1="23" x2="16" y2="23"/>
                    </svg>
                  </button>
                  <textarea className="chat-input"
                    placeholder={`Message ${activeConvo.otherUser?.name?.split(' ')[0]}…`}
                    value={input} onChange={handleInputChange} onKeyDown={handleKeyDown} rows={1} />
                  <button className="send-btn" onClick={sendMessage} disabled={!input.trim()}>
                    <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><path d="M22 2L11 13"/><path d="M22 2L15 22 11 13 2 9l20-7z"/></svg>
                  </button>
                </div>
              )}
              {!recording && <p className="input-hint">Enter to send · Shift+Enter for newline · 🎤 for voice · hover message to delete</p>}
            </div>
          </>
        )}
      </div>
    </div>
  );
}