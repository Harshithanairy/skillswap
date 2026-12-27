import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './VideoCall.css';

export default function VideoCall() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState([]);
  const [callState, setCallState] = useState('idle');
  const [remoteUser, setRemoteUser] = useState(null);
  const [incomingCall, setIncomingCall] = useState(null);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [callDuration, setCallDuration] = useState(0);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const socketRef = useRef(null);
  const pcRef = useRef(null);
  const localStreamRef = useRef(null);
  const callTimerRef = useRef(null);
  const iceServers = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] };

  useEffect(() => {
    axios.get('/api/conversations').then(res => setConversations(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!user) return;
    socketRef.current = io('http://localhost:5000');
    socketRef.current.emit('authenticate', user.id);
    socketRef.current.on('call_offer', ({ from, fromUser, offer }) => {
      setIncomingCall({ from, fromUser, offer });
      setCallState('incoming');
    });
    socketRef.current.on('call_answer', async ({ answer }) => {
      if (pcRef.current) await pcRef.current.setRemoteDescription(new RTCSessionDescription(answer));
    });
    socketRef.current.on('ice_candidate', async ({ candidate }) => {
      if (pcRef.current && candidate) await pcRef.current.addIceCandidate(new RTCIceCandidate(candidate));
    });
    socketRef.current.on('call_ended', () => { toast('Call ended', { icon: '📵' }); endCall(false); });
    socketRef.current.on('call_rejected', () => { toast.error('Call was declined'); endCall(false); });
    return () => socketRef.current?.disconnect();
  }, [user]);

  const getLocalStream = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    localStreamRef.current = stream;
    if (localVideoRef.current) localVideoRef.current.srcObject = stream;
    return stream;
  };

  const createPeerConnection = (toUserId) => {
    const pc = new RTCPeerConnection(iceServers);
    pcRef.current = pc;
    pc.onicecandidate = (e) => {
      if (e.candidate) socketRef.current.emit('ice_candidate', { to: toUserId, candidate: e.candidate });
    };
    pc.ontrack = (e) => {
      if (remoteVideoRef.current) remoteVideoRef.current.srcObject = e.streams[0];
    };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'connected') {
        setCallState('in-call');
        callTimerRef.current = setInterval(() => setCallDuration(d => d + 1), 1000);
      }
      if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') endCall(false);
    };
    return pc;
  };

  const startCall = async (targetUser) => {
    try {
      setRemoteUser(targetUser);
      setCallState('calling');
      const stream = await getLocalStream();
      const pc = createPeerConnection(targetUser.id);
      stream.getTracks().forEach(track => pc.addTrack(track, stream));
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      socketRef.current.emit('call_offer', {
        to: targetUser.id, from: user.id,
        fromUser: { id: user.id, name: user.name, avatar: user.avatar },
        offer
      });
    } catch {
      toast.error('Could not access camera/microphone');
      setCallState('idle');
    }
  };

  const acceptCall = async () => {
    try {
      const { from, offer } = incomingCall;
      setRemoteUser(incomingCall.fromUser);
      const stream = await getLocalStream();
      const pc = createPeerConnection(from);
      stream.getTracks().forEach(track => pc.addTrack(track, stream));
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socketRef.current.emit('call_answer', { to: from, answer });
      setCallState('in-call');
      callTimerRef.current = setInterval(() => setCallDuration(d => d + 1), 1000);
      setIncomingCall(null);
    } catch { toast.error('Could not accept call'); }
  };

  const rejectCall = () => {
    socketRef.current.emit('call_rejected', { to: incomingCall.from });
    setIncomingCall(null);
    setCallState('idle');
  };

  const endCall = (notify = true) => {
    if (notify && remoteUser && socketRef.current)
      socketRef.current.emit('call_ended', { to: remoteUser.id });
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(t => t.stop());
      localStreamRef.current = null;
    }
    if (pcRef.current) { pcRef.current.close(); pcRef.current = null; }
    if (callTimerRef.current) { clearInterval(callTimerRef.current); callTimerRef.current = null; }
    if (localVideoRef.current) localVideoRef.current.srcObject = null;
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
    setCallState('idle');
    setRemoteUser(null);
    setCallDuration(0);
    setMicOn(true);
    setCamOn(true);
  };

  const toggleMic = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getAudioTracks().forEach(t => { t.enabled = !micOn; });
      setMicOn(m => !m);
    }
  };

  const toggleCam = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getVideoTracks().forEach(t => { t.enabled = !camOn; });
      setCamOn(c => !c);
    }
  };

  const formatTime = (s) => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
  const initials = (name) => name?.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase();

  return (
    <div className="videocall-page">

      {callState === 'incoming' && incomingCall && (
        <div className="incoming-overlay">
          <div className="incoming-card">
            <div className="incoming-ring" />
            <div className="avatar" style={{ width:72, height:72, fontSize:22 }}>
              {initials(incomingCall.fromUser?.name || '?')}
            </div>
            <h3>{incomingCall.fromUser?.name}</h3>
            <p>Incoming video call…</p>
            <div className="incoming-actions">
              <button className="call-btn reject" onClick={rejectCall}>
                <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22">
                  <path d="M13.73 14.73l-3.46-3.46a11.4 11.4 0 0 1-2.73-4.36l2.19-2.19a1 1 0 0 0 .21-1.09L8.18.68A1 1 0 0 0 7.25 0H2A2 2 0 0 0 0 2c0 11.05 8.95 20 20 20a2 2 0 0 0 2-2v-5.25a1 1 0 0 0-.68-.93l-4.9-1.76a1 1 0 0 0-1.09.21z"/>
                </svg>
              </button>
              <button className="call-btn accept" onClick={acceptCall}>
                <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22">
                  <path d="M13.73 14.73l-3.46-3.46a11.4 11.4 0 0 1-2.73-4.36l2.19-2.19a1 1 0 0 0 .21-1.09L8.18.68A1 1 0 0 0 7.25 0H2A2 2 0 0 0 0 2c0 11.05 8.95 20 20 20a2 2 0 0 0 2-2v-5.25a1 1 0 0 0-.68-.93l-4.9-1.76a1 1 0 0 0-1.09.21z"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {(callState === 'in-call' || callState === 'calling') && (
        <div className="call-screen">
          <video ref={remoteVideoRef} className="remote-video" autoPlay playsInline />
          {callState === 'calling' && (
            <div className="calling-overlay">
              <div className="calling-pulse" />
              <div className="avatar" style={{ width:80, height:80, fontSize:24 }}>
                {initials(remoteUser?.name || '?')}
              </div>
              <h3>{remoteUser?.name}</h3>
              <p>Calling…</p>
            </div>
          )}
          <video ref={localVideoRef} className="local-video" autoPlay playsInline muted />
          <div className="call-info-bar">
            <span>{remoteUser?.name}</span>
            {callState === 'in-call' && <span className="call-timer">{formatTime(callDuration)}</span>}
          </div>
          <div className="call-controls">
            <button className={`ctrl-btn ${micOn ? '' : 'off'}`} onClick={toggleMic}>
              {micOn
                ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>
                : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20"><line x1="1" y1="1" x2="23" y2="23"/><path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>
              }
            </button>
            <button className={`ctrl-btn ${camOn ? '' : 'off'}`} onClick={toggleCam}>
              {camOn
                ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>
                : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20"><line x1="1" y1="1" x2="23" y2="23"/><path d="M7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h12a2 2 0 0 0 1.42-.6"/><polygon points="16 12 23 7 23 17 16 12"/></svg>
              }
            </button>
            <button className="ctrl-btn end" onClick={() => endCall(true)}>
              <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                <path d="M13.73 14.73l-3.46-3.46a11.4 11.4 0 0 1-2.73-4.36l2.19-2.19a1 1 0 0 0 .21-1.09L8.18.68A1 1 0 0 0 7.25 0H2A2 2 0 0 0 0 2c0 11.05 8.95 20 20 20a2 2 0 0 0 2-2v-5.25a1 1 0 0 0-.68-.93l-4.9-1.76a1 1 0 0 0-1.09.21z"/>
              </svg>
            </button>
          </div>
        </div>
      )}

      {callState === 'idle' && (
        <div className="videocall-inner">
          <div className="vc-header animate-in">
            <div>
              <h1>Video Calls</h1>
              <p>Start a face-to-face skill session</p>
            </div>
            <div className="vc-badge">
              <span className="live-dot" />
              WebRTC Live
            </div>
          </div>
          <div className="vc-info animate-in animate-in-delay-1">
            <span>💡</span>
            <p>Video calls work between two browsers on the <strong>same network</strong>.</p>
          </div>
          {conversations.length === 0 ? (
            <div className="empty-state">
              <div className="icon">📞</div>
              <h3>No contacts yet</h3>
              <p>Accept a swap request first to unlock video calling</p>
              <button className="btn btn-primary" onClick={() => navigate('/requests')}>Go to Requests</button>
            </div>
          ) : (
            <div className="contacts-list animate-in animate-in-delay-2">
              <h3 className="contacts-title">Your Swap Partners</h3>
              {conversations.map(c => (
                <div key={c.id} className="contact-row">
                  <div className="avatar" style={{ width:48, height:48, fontSize:15 }}>
                    {initials(c.otherUser?.name || '?')}
                  </div>
                  <div className="contact-info">
                    <span className="contact-name">{c.otherUser?.name}</span>
                    <span className="contact-status">
                      <span className="live-dot" style={{ width:6, height:6 }} />
                      Available
                    </span>
                  </div>
                  <button className="btn btn-primary btn-sm" onClick={() => startCall(c.otherUser)}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>
                    Call
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}