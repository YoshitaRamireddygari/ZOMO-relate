import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import ProtectedRoute from './routes/ProtectedRoute';

// Pages
import Landing from './pages/Landing/Landing';
import Login from './pages/Login/Login';
import Register from './pages/Register/Register';
import ForgotPassword from './pages/ForgotPassword/ForgotPassword';
import ResetPassword from './pages/ResetPassword/ResetPassword';
import CreateProfile from './pages/CreateProfile/CreateProfile';
import Home from './pages/Home/Home';
import Communities from './pages/Communities/Communities';
import CommunityMembers from './pages/CommunityMembers/CommunityMembers';
import Profile from './pages/Profile/Profile';
import OtherUserProfile from './pages/OtherUserProfile/OtherUserProfile';
import EditProfile from './pages/EditProfile/EditProfile';
import ConnectionRequests from './pages/ConnectionRequests/ConnectionRequests';
import Connections from './pages/Connections/Connections';
import Chats from './pages/Chats/Chats';
import ChatRoom from './pages/ChatRoom/ChatRoom';
import Settings from './pages/Settings/Settings';
import BlockedUsers from './pages/BlockedUsers/BlockedUsers';
import Reports from './pages/Reports/Reports';
import PageNotFound from './pages/PageNotFound/PageNotFound';

function App() {
  return (
    <AppProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* Protected Routes */}
          <Route 
            path="/create-profile" 
            element={
              <ProtectedRoute>
                <CreateProfile />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/home" 
            element={
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/communities" 
            element={
              <ProtectedRoute>
                <Communities />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/community/:id" 
            element={
              <ProtectedRoute>
                <CommunityMembers />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/user/:username" 
            element={
              <ProtectedRoute>
                <OtherUserProfile />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/edit-profile" 
            element={
              <ProtectedRoute>
                <EditProfile />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/requests" 
            element={
              <ProtectedRoute>
                <ConnectionRequests />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/connections" 
            element={
              <ProtectedRoute>
                <Connections />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/chat" 
            element={
              <ProtectedRoute>
                <Chats />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/chat/:id" 
            element={
              <ProtectedRoute>
                <ChatRoom />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/settings" 
            element={
              <ProtectedRoute>
                <Settings />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/blocked" 
            element={
              <ProtectedRoute>
                <BlockedUsers />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/reports" 
            element={
              <ProtectedRoute>
                <Reports />
              </ProtectedRoute>
            } 
          />

          {/* Fallback 404 Route */}
          <Route path="*" element={<PageNotFound />} />
        </Routes>
      </Router>
    </AppProvider>
  );
}

export default App;
