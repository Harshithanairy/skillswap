import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import Navbar from './components/Navbar';
import Signup from './pages/Signup';
import Login from './pages/Login';
import Profile from './pages/Profile';
import Search from './pages/Search';
import Requests from './pages/Requests';
import Chat from './pages/Chat';
import Games from './pages/Games';
import VideoCall from './pages/VideoCall';
import Notifications from './pages/Notifications';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="page-loader"><div className="spinner" /></div>;
  return user ? children : <Navigate to="/login" replace />;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="page-loader"><div className="spinner" /></div>;
  return !user ? children : <Navigate to="/search" replace />;
};

export default function App() {
  const { user } = useAuth();
  return (
    <BrowserRouter>
      {user && <Navbar />}
      <SocketProvider>
        <Routes>
          <Route path="/"               element={<Navigate to={user ? '/search' : '/login'} replace />} />
          <Route path="/signup"         element={<PublicRoute><Signup /></PublicRoute>} />
          <Route path="/login"          element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/profile"        element={<PrivateRoute><Profile /></PrivateRoute>} />
          <Route path="/profile/:id"    element={<PrivateRoute><Profile /></PrivateRoute>} />
          <Route path="/search"         element={<PrivateRoute><Search /></PrivateRoute>} />
          <Route path="/requests"       element={<PrivateRoute><Requests /></PrivateRoute>} />
          <Route path="/chat"           element={<PrivateRoute><Chat /></PrivateRoute>} />
          <Route path="/chat/:id"       element={<PrivateRoute><Chat /></PrivateRoute>} />
          <Route path="/games"          element={<PrivateRoute><Games /></PrivateRoute>} />
          <Route path="/video-call"     element={<PrivateRoute><VideoCall /></PrivateRoute>} />
          <Route path="/notifications"  element={<PrivateRoute><Notifications /></PrivateRoute>} />
        </Routes>
      </SocketProvider>
    </BrowserRouter>
  );
}