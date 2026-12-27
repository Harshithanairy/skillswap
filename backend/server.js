const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const http = require('http');
const { Server } = require('socket.io');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { getData, setData } = require('./db');
const { authMiddleware, JWT_SECRET } = require('./middleware');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: 'http://localhost:3000', methods: ['GET', 'POST'] }
});

app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());
app.use(morgan('dev'));

// ─── HELPERS ───────────────────────────────────────────────────────────────────

const createNotification = (data, type, title, message, link = '') => {
  const notif = {
    id: uuidv4(),
    userId: type === 'to' ? data.toUserId : data.fromUserId,
    type,
    title,
    message,
    link,
    read: false,
    createdAt: new Date().toISOString()
  };
  const db = getData();
  if (!db.notifications) db.notifications = [];
  db.notifications.push(notif);
  setData(db);
  io.to(notif.userId).emit('notification', notif);
  return notif;
};

// ─── AUTH ──────────────────────────────────────────────────────────────────────

app.post('/api/auth/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ error: 'All fields required' });
    const data = getData();
    if (data.users.find(u => u.email === email))
      return res.status(400).json({ error: 'Email already registered' });
    const hashed = await bcrypt.hash(password, 10);
    const user = {
      id: uuidv4(), name, email, password: hashed,
      avatar: null, bio: '', location: '',
      skillsOffered: [], skillsWanted: [],
      rating: 0, reviewCount: 0,
      availability: 'Flexible',
      joinedAt: new Date().toISOString()
    };
    data.users.push(user);
    if (!data.notifications) data.notifications = [];
    if (!data.sessions) data.sessions = [];
    setData(data);
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '30d' });
    const { password: _, ...userSafe } = user;
    res.status(201).json({ token, user: userSafe });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const data = getData();
    const user = data.users.find(u => u.email === email);
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '30d' });
    const { password: _, ...userSafe } = user;
    res.json({ token, user: userSafe });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/auth/me', authMiddleware, (req, res) => {
  const data = getData();
  const user = data.users.find(u => u.id === req.userId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const { password: _, ...userSafe } = user;
  res.json(userSafe);
});

// ─── PROFILE ───────────────────────────────────────────────────────────────────

app.put('/api/profile', authMiddleware, (req, res) => {
  const data = getData();
  const idx = data.users.findIndex(u => u.id === req.userId);
  if (idx === -1) return res.status(404).json({ error: 'User not found' });
  const allowed = ['name', 'bio', 'location', 'skillsOffered', 'skillsWanted', 'availability', 'avatar'];
  allowed.forEach(f => { if (req.body[f] !== undefined) data.users[idx][f] = req.body[f]; });
  setData(data);
  const { password: _, ...userSafe } = data.users[idx];
  res.json(userSafe);
});

app.get('/api/profile/:id', authMiddleware, (req, res) => {
  const data = getData();
  const user = data.users.find(u => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const { password: _, ...userSafe } = user;
  res.json(userSafe);
});

// ─── SEARCH ────────────────────────────────────────────────────────────────────

app.get('/api/users/search', authMiddleware, (req, res) => {
  const { q, skill, availability } = req.query;
  const data = getData();
  let results = data.users.filter(u => u.id !== req.userId);
  if (q) {
    const query = q.toLowerCase();
    results = results.filter(u =>
      u.name.toLowerCase().includes(query) ||
      (u.bio||'').toLowerCase().includes(query) ||
      (u.location||'').toLowerCase().includes(query) ||
      (u.skillsOffered||[]).some(s => s.toLowerCase().includes(query)) ||
      (u.skillsWanted||[]).some(s => s.toLowerCase().includes(query))
    );
  }
  if (skill) results = results.filter(u => (u.skillsOffered||[]).some(s => s.toLowerCase().includes(skill.toLowerCase())));
  if (availability && availability !== 'All') results = results.filter(u => u.availability === availability);
  res.json(results.map(({ password: _, ...u }) => u));
});

// ─── REQUESTS ──────────────────────────────────────────────────────────────────

app.post('/api/requests', authMiddleware, (req, res) => {
  try {
    const { toUserId, mySkill, theirSkill, message } = req.body;
    if (!toUserId || !mySkill || !theirSkill)
      return res.status(400).json({ error: 'Missing required fields' });
    const data = getData();
    const toUser = data.users.find(u => u.id === toUserId);
    const fromUser = data.users.find(u => u.id === req.userId);
    if (!toUser) return res.status(404).json({ error: 'User not found' });
    if (data.requests.find(r => r.fromUserId === req.userId && r.toUserId === toUserId && r.status === 'pending'))
      return res.status(400).json({ error: 'Request already pending' });
    const request = {
      id: uuidv4(), fromUserId: req.userId, toUserId,
      mySkill, theirSkill, message: message || '',
      status: 'pending', createdAt: new Date().toISOString()
    };
    data.requests.push(request);
    setData(data);
    createNotification(
      { toUserId, fromUserId: req.userId },
      'to', '🔄 New Swap Request',
      `${fromUser.name} wants to swap ${mySkill} ↔ ${theirSkill}`,
      '/requests'
    );
    io.to(toUserId).emit('new_request', { request });
    res.status(201).json(request);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/requests', authMiddleware, (req, res) => {
  const data = getData();
  const userRequests = data.requests.filter(r => r.fromUserId === req.userId || r.toUserId === req.userId);
  const enriched = userRequests.map(r => {
    const fromUser = data.users.find(u => u.id === r.fromUserId);
    const toUser = data.users.find(u => u.id === r.toUserId);
    return {
      ...r,
      fromUser: fromUser ? { id: fromUser.id, name: fromUser.name, avatar: fromUser.avatar } : null,
      toUser: toUser ? { id: toUser.id, name: toUser.name, avatar: toUser.avatar } : null
    };
  });
  res.json(enriched);
});

app.put('/api/requests/:id', authMiddleware, (req, res) => {
  const { status } = req.body;
  const data = getData();
  const idx = data.requests.findIndex(r => r.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Request not found' });
  if (data.requests[idx].toUserId !== req.userId) return res.status(403).json({ error: 'Not authorized' });
  data.requests[idx].status = status;
  const r = data.requests[idx];
  const accepter = data.users.find(u => u.id === req.userId);
  if (status === 'accepted') {
    const exists = data.conversations.find(c =>
      (c.user1Id === r.fromUserId && c.user2Id === r.toUserId) ||
      (c.user1Id === r.toUserId && c.user2Id === r.fromUserId)
    );
    if (!exists) {
      data.conversations.push({
        id: uuidv4(), user1Id: r.fromUserId, user2Id: r.toUserId,
        createdAt: new Date().toISOString()
      });
    }
    createNotification(
      { toUserId: r.fromUserId, fromUserId: req.userId },
      'to', '✅ Request Accepted!',
      `${accepter.name} accepted your swap request! Start chatting.`,
      '/chat'
    );
    io.to(r.fromUserId).emit('request_accepted', { requestId: r.id });
  } else if (status === 'rejected') {
    createNotification(
      { toUserId: r.fromUserId, fromUserId: req.userId },
      'to', '❌ Request Declined',
      `${accepter.name} declined your swap request.`,
      '/requests'
    );
  }
  setData(data);
  res.json(data.requests[idx]);
});

// ─── CONVERSATIONS ─────────────────────────────────────────────────────────────

app.get('/api/conversations', authMiddleware, (req, res) => {
  const data = getData();
  const convos = data.conversations.filter(c => c.user1Id === req.userId || c.user2Id === req.userId);
  const enriched = convos.map(c => {
    const otherId = c.user1Id === req.userId ? c.user2Id : c.user1Id;
    const other = data.users.find(u => u.id === otherId);
    const msgs = (data.messages || []).filter(m => m.conversationId === c.id);
    return {
      ...c,
      otherUser: other ? { id: other.id, name: other.name, avatar: other.avatar } : null,
      lastMessage: msgs[msgs.length - 1] || null,
      unreadCount: msgs.filter(m => m.senderId !== req.userId && !m.read).length
    };
  });
  res.json(enriched);
});

app.get('/api/conversations/:id/messages', authMiddleware, (req, res) => {
  const data = getData();
  const convo = data.conversations.find(c => c.id === req.params.id);
  if (!convo) return res.status(404).json({ error: 'Not found' });
  if (convo.user1Id !== req.userId && convo.user2Id !== req.userId)
    return res.status(403).json({ error: 'Not authorized' });
  if (!data.messages) data.messages = [];
  data.messages.forEach(m => {
    if (m.conversationId === req.params.id && m.senderId !== req.userId) m.read = true;
  });
  setData(data);
  res.json(data.messages.filter(m => m.conversationId === req.params.id));
});

// ─── NOTIFICATIONS ─────────────────────────────────────────────────────────────

app.get('/api/notifications', authMiddleware, (req, res) => {
  const data = getData();
  if (!data.notifications) return res.json([]);
  const userNotifs = data.notifications
    .filter(n => n.userId === req.userId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 50);
  res.json(userNotifs);
});

app.get('/api/notifications/unread-count', authMiddleware, (req, res) => {
  const data = getData();
  if (!data.notifications) return res.json({ count: 0 });
  const count = data.notifications.filter(n => n.userId === req.userId && !n.read).length;
  res.json({ count });
});

app.put('/api/notifications/read-all', authMiddleware, (req, res) => {
  const data = getData();
  if (!data.notifications) return res.json({ ok: true });
  data.notifications.forEach(n => { if (n.userId === req.userId) n.read = true; });
  setData(data);
  res.json({ ok: true });
});

app.put('/api/notifications/:id/read', authMiddleware, (req, res) => {
  const data = getData();
  if (!data.notifications) return res.json({ ok: true });
  const idx = data.notifications.findIndex(n => n.id === req.params.id && n.userId === req.userId);
  if (idx !== -1) { data.notifications[idx].read = true; setData(data); }
  res.json({ ok: true });
});

app.delete('/api/notifications/:id', authMiddleware, (req, res) => {
  const data = getData();
  if (!data.notifications) return res.json({ ok: true });
  data.notifications = data.notifications.filter(
    n => !(n.id === req.params.id && n.userId === req.userId)
  );
  setData(data);
  res.json({ ok: true });
});

// ─── SOCKET.IO ─────────────────────────────────────────────────────────────────

const connectedUsers = {};

// ─────────────────────────────────────────────────────────────────────────────
// ADD THESE TWO BLOCKS TO YOUR EXISTING backend/server.js
// ─────────────────────────────────────────────────────────────────────────────

// ── BLOCK 1: Replace your existing io.on('connection') block ─────────────────
//
// Find:   io.on('connection', (socket) => {
// Replace the entire io.on block with this:

io.on('connection', (socket) => {

  socket.on('authenticate', (userId) => {
    if (!userId) return;
    connectedUsers[userId] = socket.id;
    socket.userId = userId;
    socket.join(userId);
    console.log(`✅ User connected: ${userId}`);
    // Send any upcoming session reminders on login
    sendSessionReminders(userId);
  });

  socket.on('send_message', ({ conversationId, content, toUserId }) => {
    try {
      const senderId = socket.userId ||
        Object.keys(connectedUsers).find(k => connectedUsers[k] === socket.id);
      if (!senderId) { socket.emit('message_error', { error: 'Not authenticated' }); return; }
      const data = getData();
      if (!data.messages) data.messages = [];
      if (!data.conversations) data.conversations = [];
      const convo = data.conversations.find(c => c.id === conversationId);
      if (!convo) { socket.emit('message_error', { error: 'Conversation not found' }); return; }
      const message = {
        id: uuidv4(), conversationId, senderId,
        content, read: false, createdAt: new Date().toISOString()
      };
      data.messages.push(message);
      setData(data);
      io.to(toUserId).emit('new_message', message);
      socket.emit('message_sent', message);
    } catch (err) {
      console.error('send_message error:', err);
      socket.emit('message_error', { error: err.message });
    }
  });

  socket.on('delete_message', ({ messageId, conversationId, toUserId }) => {
    try {
      const senderId = socket.userId ||
        Object.keys(connectedUsers).find(k => connectedUsers[k] === socket.id);
      if (!senderId) return;
      const data = getData();
      if (!data.messages) return;
      const idx = data.messages.findIndex(m => m.id === messageId && m.senderId === senderId);
      if (idx !== -1) {
        data.messages.splice(idx, 1);
        setData(data);
      }
      io.to(toUserId).emit('message_deleted', { messageId });
      socket.emit('message_deleted', { messageId });
    } catch (err) {
      console.error('delete_message error:', err);
    }
  });

  socket.on('typing', ({ conversationId, toUserId, isTyping }) => {
    io.to(toUserId).emit('user_typing', { conversationId, isTyping });
  });

  socket.on('call_offer',    ({ to, from, fromUser, offer }) => io.to(to).emit('call_offer', { from, fromUser, offer }));
  socket.on('call_answer',   ({ to, answer })                => io.to(to).emit('call_answer', { answer }));
  socket.on('ice_candidate', ({ to, candidate })             => io.to(to).emit('ice_candidate', { candidate }));
  socket.on('call_ended',    ({ to })                        => io.to(to).emit('call_ended'));
  socket.on('call_rejected', ({ to })                        => io.to(to).emit('call_rejected'));

  socket.on('disconnect', () => {
    const userId = socket.userId ||
      Object.keys(connectedUsers).find(k => connectedUsers[k] === socket.id);
    if (userId) {
      delete connectedUsers[userId];
      console.log(`❌ User disconnected: ${userId}`);
    }
  });
});


// ── BLOCK 2: Replace your sendTodayReminders function and setInterval ─────────
//
// Find:   const sendTodayReminders = ...
// Replace with this full block (paste BEFORE the server.listen line):

const sendSessionReminders = (userId) => {
  const data = getData();
  if (!data.sessions) return;
  const now = new Date();
  const in60 = new Date(now.getTime() + 60 * 60 * 1000);

  data.sessions.forEach(s => {
    if (s.fromUserId !== userId && s.toUserId !== userId) return;
    if (s.status !== 'accepted') return;
    const sessionTime = new Date(s.scheduledAt);
    if (sessionTime < now || sessionTime > in60) return;

    const diffMs = sessionTime - now;
    const mins = Math.round(diffMs / 60000);

    let title, message;
    if (mins <= 5) {
      title = '🚨 Session Starting NOW!';
      message = `"${s.title}" is starting! Join immediately.`;
    } else if (mins <= 15) {
      title = '⏰ Session in 15 Minutes!';
      message = `"${s.title}" starts at ${new Date(s.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}. Get ready!`;
    } else if (mins <= 30) {
      title = '⏰ Session in 30 Minutes!';
      message = `"${s.title}" starts at ${new Date(s.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}. Prepare yourself!`;
    } else {
      title = '📅 Upcoming Session Today!';
      message = `"${s.title}" is scheduled at ${new Date(s.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} today.`;
    }

    io.to(userId).emit('notification', {
      id: 'reminder_' + s.id + '_' + userId + '_' + Date.now(),
      type: mins <= 5 ? 'urgent' : 'reminder',
      title,
      message,
      link: '/notifications',
      read: false,
      createdAt: new Date().toISOString()
    });
  });
};

// Check every minute for session reminders
setInterval(() => {
  const data = getData();
  if (!data.sessions) return;
  const now = new Date();

  data.sessions.forEach(s => {
    if (s.status !== 'accepted') return;
    const sessionTime = new Date(s.scheduledAt);
    const diffMs = sessionTime - now;
    const diffMins = diffMs / 60000;

    // Fire at exactly 60, 30, 15, 5, 0 minutes before
    const checkpoints = [60, 30, 15, 5, 0];
    checkpoints.forEach(cp => {
      if (diffMins > cp - 0.6 && diffMins <= cp + 0.6) {
        [s.fromUserId, s.toUserId].forEach(uid => {
          if (!connectedUsers[uid]) return; // only notify online users

          let title, msg;
          if (cp === 0) {
            title = '🚨 Session Starting NOW!';
            msg = `"${s.title}" is starting! Join your partner immediately.`;
          } else if (cp === 5) {
            title = '🚨 Session in 5 Minutes!';
            msg = `"${s.title}" starts in 5 minutes at ${sessionTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}. Join now!`;
          } else if (cp === 15) {
            title = '⏰ Session in 15 Minutes!';
            msg = `"${s.title}" at ${sessionTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}. Almost time!`;
          } else if (cp === 30) {
            title = '⏰ Session in 30 Minutes!';
            msg = `"${s.title}" at ${sessionTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}. Get ready!`;
          } else {
            title = '📅 Session in 1 Hour!';
            msg = `"${s.title}" at ${sessionTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} today.`;
          }

          const notif = {
            id: `reminder_${cp}_${s.id}_${uid}`,
            type: cp <= 5 ? 'urgent' : 'reminder',
            title,
            message: msg,
            link: '/notifications',
            read: false,
            createdAt: new Date().toISOString()
          };

          // Save to DB
          const db = getData();
          if (!db.notifications) db.notifications = [];
          // Avoid duplicate reminders
          const alreadySent = db.notifications.find(n => n.id === notif.id);
          if (!alreadySent) {
            db.notifications.push({ ...notif, userId: uid });
            setData(db);
          }

          io.to(uid).emit('notification', notif);
        });
      }
    });
  });
}, 60 * 1000);
io.on('connection', (socket) => {

  // ── Authenticate ──
  socket.on('authenticate', (userId) => {
    if (!userId) return;
    connectedUsers[userId] = socket.id;
    socket.userId = userId;
    socket.join(userId);
    console.log(`✅ User connected: ${userId}`);
  });

  // ── Send message ──
  socket.on('send_message', ({ conversationId, content, toUserId }) => {
    try {
      const senderId = socket.userId ||
        Object.keys(connectedUsers).find(k => connectedUsers[k] === socket.id);

      if (!senderId) {
        socket.emit('message_error', { error: 'Not authenticated' });
        return;
      }

      const data = getData();
      if (!data.messages) data.messages = [];
      if (!data.conversations) data.conversations = [];

      const convo = data.conversations.find(c => c.id === conversationId);
      if (!convo) {
        socket.emit('message_error', { error: 'Conversation not found' });
        return;
      }

      const message = {
        id: uuidv4(),
        conversationId,
        senderId,
        content,
        read: false,
        createdAt: new Date().toISOString()
      };

      data.messages.push(message);
      setData(data);

      io.to(toUserId).emit('new_message', message);
      socket.emit('message_sent', message);

    } catch (err) {
      console.error('send_message error:', err);
      socket.emit('message_error', { error: err.message });
    }
  });

  // ── Typing ──
  socket.on('typing', ({ conversationId, toUserId, isTyping }) => {
    io.to(toUserId).emit('user_typing', { conversationId, isTyping });
  });

  // ── Video call signaling ──
  socket.on('call_offer',    ({ to, from, fromUser, offer }) => io.to(to).emit('call_offer', { from, fromUser, offer }));
  socket.on('call_answer',   ({ to, answer })                => io.to(to).emit('call_answer', { answer }));
  socket.on('ice_candidate', ({ to, candidate })             => io.to(to).emit('ice_candidate', { candidate }));
  socket.on('call_ended',    ({ to })                        => io.to(to).emit('call_ended'));
  socket.on('call_rejected', ({ to })                        => io.to(to).emit('call_rejected'));

  // ── Disconnect ──
  socket.on('disconnect', () => {
    const userId = socket.userId ||
      Object.keys(connectedUsers).find(k => connectedUsers[k] === socket.id);
    if (userId) {
      delete connectedUsers[userId];
      console.log(`❌ User disconnected: ${userId}`);
    }
  });
});

// ─── START ─────────────────────────────────────────────────────────────────────

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`\n🚀 SkillSwap API → http://localhost:${PORT}`);
  console.log(`📁 Data saved at: backend/data.json`);
  console.log(`🔔 Notification system active\n`);
});