# SwapIQ — Skill Swap Platform

**Trade skills. Grow smarter. Together.**

SwapIQ (originally _SkillSwap_) is a full-stack peer-to-peer skill exchange web app. Instead of paying for courses, users trade what they know for what they want to learn — for example, a React developer teaches React to a designer who teaches Figma in return.

The app covers the whole journey: **Signup → Login → Profile → Search → Request → Chat**, plus video calls, games, notifications and a dark/light theme.

---

## Features

| Area                     | What it does                                                                                    |
| ------------------------ | ----------------------------------------------------------------------------------------------- |
| **Authentication**       | Signup and login with JWT (30-day token), passwords hashed with bcrypt, protected routes        |
| **Profile**              | Editable bio, location, availability, skills offered and skills wanted (with skill suggestions) |
| **Discover / Search**    | Live search by name, skill or location, with category and availability filters                  |
| **Swap requests**        | Send a request with a message, accept or decline, view incoming / sent / active swaps           |
| **Real-time chat**       | Instant messaging over Socket.IO, typing indicator, unread badges                               |
| **Voice messages**       | Record from the microphone and play back with a waveform                                        |
| **Delete message**       | Hover over a message you sent to delete it for both users                                       |
| **Video calls**          | WebRTC peer-to-peer calls with mic and camera toggle and a call timer                           |
| **Notifications**        | Live bell with unread count, dropdown, full notifications page, browser pop-ups                 |
| **Games**                | Tech Quiz, Chill Trivia (relaxing, no timer) and Code Output, each with Easy / Medium / Hard    |
| **Randomised questions** | Every play draws a fresh random set from a larger question pool                                 |
| **Dark / Light mode**    | Toggle in the navbar; the choice is saved in `localStorage`                                     |

---

## Tech Stack

**Frontend**

- React 18, React Router v6
- Axios (REST calls with JWT header)
- Socket.IO Client
- React Hot Toast
- Plain CSS with CSS variables for theming

**Backend**

- Node.js, Express
- Socket.IO (messages, notifications, video-call signalling)
- bcryptjs, jsonwebtoken, uuid, cors, morgan
- Flat-file persistence in `backend/data.json`

**Browser APIs**

- WebRTC (video calls), MediaRecorder (voice messages), Notification API (pop-ups)

---

## Project Structure

```
skillswap/
├── backend/
│   ├── server.js          # REST API + Socket.IO events
│   ├── db.js              # getData()/setData() JSON store + demo user seeding
│   ├── middleware.js      # JWT auth middleware and JWT_SECRET
│   ├── data.json          # created automatically on first run
│   └── package.json
└── frontend/
    ├── public/index.html
    ├── package.json       # includes "proxy": "http://localhost:5000"
    └── src/
        ├── index.js       # ThemeProvider + AuthProvider
        ├── App.js         # routes (private / public)
        ├── index.css      # global styles, dark and light variables
        ├── context/
        │   ├── AuthContext.js
        │   ├── SocketContext.js
        │   └── ThemeContext.js
        ├── components/
        │   ├── Navbar.js / Navbar.css
        │   ├── UserCard.js / UserCard.css
        │   └── RequestModal.js / RequestModal.css
        └── pages/
            ├── Signup.js, Login.js, Auth.css, AuthExtra.css
            ├── Profile.js / Profile.css
            ├── Search.js / Search.css
            ├── Requests.js / Requests.css
            ├── Chat.js / Chat.css
            ├── VideoCall.js / VideoCall.css
            ├── Games.js / Games.css
            └── Notifications.js / Notifications.css
```

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org) (LTS)
- VS Code (or any editor)

### 1. Install dependencies

Open two terminals in VS Code (`` Ctrl+` ``).

```bash
# Terminal 1 — backend
cd backend
npm install

# Terminal 2 — frontend
cd frontend
npm install
```

### 2. Run both servers

```bash
# Terminal 1 — backend (http://localhost:5000)
cd backend
node server.js

# Terminal 2 — frontend (http://localhost:3000)
cd frontend
npm start
```

The app opens at **http://localhost:3000**.

### Demo accounts

All demo users share the password `password123`.

| Name         | Email              |
| ------------ | ------------------ |
| Alex Rivera  | alex@example.com   |
| Priya Sharma | priya@example.com  |
| Marcus Chen  | marcus@example.com |
| Sofia Torres | sofia@example.com  |
| James Okafor | james@example.com  |
| Luna Park    | luna@example.com   |

The login page also has a **Try the demo** button that fills in Alex's credentials.

### Testing two users at once

Use a normal window for one account and an **incognito window** for another. Send a swap request from one, accept it in the other, then chat, call and watch the notifications arrive in real time.

---

## How It Works

### User flow

```
Signup / Login → Profile → Discover → Request Swap → (partner accepts) → Chat / Video Call
```

1. Create an account and fill in your profile (skills offered and wanted).
2. Browse **Discover** and click **Request Swap** on someone with a matching skill.
3. The other user sees a notification and accepts under **Requests**.
4. Accepting creates a conversation, so both users can chat and start a video call.

### API endpoints

| Method | Endpoint                          | Purpose                               |
| ------ | --------------------------------- | ------------------------------------- |
| POST   | `/api/auth/signup`                | Create account                        |
| POST   | `/api/auth/login`                 | Log in, receive JWT                   |
| GET    | `/api/auth/me`                    | Current user                          |
| PUT    | `/api/profile`                    | Update own profile                    |
| GET    | `/api/profile/:id`                | View another profile                  |
| GET    | `/api/users/search`               | Search (`q`, `skill`, `availability`) |
| POST   | `/api/requests`                   | Send swap request                     |
| GET    | `/api/requests`                   | List your requests                    |
| PUT    | `/api/requests/:id`               | Accept or decline                     |
| GET    | `/api/conversations`              | List conversations                    |
| GET    | `/api/conversations/:id/messages` | Load messages                         |
| GET    | `/api/notifications`              | List notifications                    |
| GET    | `/api/notifications/unread-count` | Unread count                          |
| PUT    | `/api/notifications/read-all`     | Mark all read                         |
| PUT    | `/api/notifications/:id/read`     | Mark one read                         |
| DELETE | `/api/notifications/:id`          | Dismiss one                           |

All routes except signup and login require the header `Authorization: Bearer <token>`.

### Socket.IO events

| Event                                                                       | Direction       | Purpose                   |
| --------------------------------------------------------------------------- | --------------- | ------------------------- |
| `authenticate`                                                              | client → server | Join your personal room   |
| `send_message` / `new_message` / `message_sent`                             | both            | Send and receive messages |
| `delete_message` / `message_deleted`                                        | both            | Delete a sent message     |
| `typing` / `user_typing`                                                    | both            | Typing indicator          |
| `notification`                                                              | server → client | Live notification         |
| `call_offer`, `call_answer`, `ice_candidate`, `call_ended`, `call_rejected` | both            | WebRTC signalling         |

### Games

| Game             | Style                                                                                               |
| ---------------- | --------------------------------------------------------------------------------------------------- |
| **Tech Quiz**    | Multiple choice with a timer and streak bonus points                                                |
| **Chill Trivia** | General-knowledge questions with no timer and a fun fact after each answer                          |
| **Code Output**  | Predict what a JavaScript snippet prints; wrong answers show the correct output with an explanation |

Each game asks you to pick **Easy, Medium or Hard**, and a fresh random set of questions is chosen every time you play.

### Theme

Colours are CSS variables defined in `index.css` under `:root` (dark) and `[data-theme="light"]`. `ThemeContext` sets the `data-theme` attribute on `<html>` and stores the choice in `localStorage`.

---

## Troubleshooting

| Problem                                                | Fix                                                                                                                                                                                                         |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `EADDRINUSE: address already in use :::5000`           | Another backend is still running. Close that terminal, or run `netstat -ano \| findstr :5000` then `taskkill /PID <id> /F`. Alternatively change the port and update the proxy and `io(...)` URLs to match. |
| `Can't resolve './pages/VideoCall'`                    | The file is missing or misnamed. File names are case-sensitive for the build: it must be exactly `VideoCall.js`.                                                                                            |
| Messages stay on the loading spinner                   | Make sure the latest `Chat.js` and `server.js` are in place, and that the backend console shows the user connecting.                                                                                        |
| `Cannot read properties of undefined (reading 'find')` | You are mixing the old `lowdb` code with the newer `getData()/setData()` version of `db.js`. Use the `fs`-based `db.js` and remove `lowdb` from `package.json`.                                             |
| Webpack warning about `setupMiddlewares`               | A harmless deprecation warning from `react-scripts`; the app still runs.                                                                                                                                    |
| No browser notification pop-up                         | Allow notifications for `localhost` in the browser's site settings.                                                                                                                                         |
| Camera or microphone not working                       | Allow the permission in the browser and close other apps using the camera.                                                                                                                                  |

---

## Known Limitations

- **Video calls** use a public STUN server only, so they work reliably on the same network. Calls across different networks need a TURN server.
- **Voice messages** are played from in-memory browser URLs, so they can't be replayed after a page refresh. Cloud storage (S3, Cloudinary) would fix this.
- **Flat-file storage** (`data.json`) is fine for a demo but not for concurrent production use; swap it for MongoDB or PostgreSQL.
- **JWT secret** is hard-coded in `middleware.js`. Move it to an environment variable (`.env`) before any real deployment.
- No email verification on signup, and the app currently runs locally only.

---

## Future Enhancements

- Cloud database (MongoDB Atlas) and deployment (Vercel + Render/Railway)
- TURN server for cross-network video calls
- Persistent voice messages in cloud storage
- Ratings and reviews after a swap
- Email verification and password reset
- Smarter partner recommendations based on skill match
- Multiplayer games and a leaderboard

---
