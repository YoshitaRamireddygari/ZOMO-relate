import React, { useState } from 'react';
import { NavLink, useNavigate, Link } from 'react-router-dom';
import { useAuth, useUser, useCommunities } from '../context/AppContext';
import { 
  FiHome, 
  FiGlobe, 
  FiUserCheck, 
  FiUsers, 
  FiMessageSquare, 
  FiSettings, 
  FiLogOut,
  FiChevronRight
} from 'react-icons/fi';
import Avatar from '../components/Avatar/Avatar';
import Toast from '../components/Toast/Toast';
import './MainLayout.css';

const MainLayout = ({ children }) => {
  const { currentUser, logout } = useAuth();
  const { connectionRequests } = useUser();
  const { communities } = useCommunities();
  const navigate = useNavigate();

  // Get pending request count for current user
  const pendingRequestsCount = connectionRequests.filter(
    req => req.toUsername === currentUser?.username && req.status === 'pending'
  ).length;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Filter user's joined communities
  const joinedCommunities = communities.filter(c => 
    currentUser?.communities?.includes(c.id)
  );

  return (
    <div className="main-layout-container">
      <Toast />
      
      {/* Top Navbar */}
      <header className="main-header glass">
        <div className="header-left">
          <Link to="/home" className="app-logo">RELATE</Link>
        </div>
        <div className="header-right">
          <Link to="/profile" className="header-profile-link">
            <span className="profile-name-span">{currentUser?.name}</span>
            <Avatar src={currentUser?.profilePicture} name={currentUser?.name} size="small" />
          </Link>
          <button className="header-logout-btn" onClick={handleLogout} title="Logout">
            <FiLogOut />
          </button>
        </div>
      </header>

      <div className="main-content-wrapper">
        {/* Desktop Sidebar */}
        <aside className="main-sidebar glass">
          <div className="sidebar-profile-card">
            <Avatar src={currentUser?.profilePicture} name={currentUser?.name} size="large" />
            <div className="sidebar-profile-info">
              <h4>{currentUser?.name}</h4>
              <span>@{currentUser?.username}</span>
            </div>
          </div>

          <nav className="sidebar-nav">
            <NavLink to="/home" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <FiHome /> <span>Home</span>
            </NavLink>
            <NavLink to="/communities" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <FiGlobe /> <span>Communities</span>
            </NavLink>
            <NavLink to="/requests" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <FiUserCheck /> 
              <span>Requests</span>
              {pendingRequestsCount > 0 && (
                <span className="nav-badge count-badge">{pendingRequestsCount}</span>
              )}
            </NavLink>
            <NavLink to="/connections" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <FiUsers /> <span>Connections</span>
            </NavLink>
            <NavLink to="/chat" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <FiMessageSquare /> <span>Chats</span>
            </NavLink>
            <NavLink to="/settings" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <FiSettings /> <span>Settings</span>
            </NavLink>
          </nav>

          <div className="sidebar-communities-section">
            <h5>My Communities</h5>
            {joinedCommunities.length === 0 ? (
              <p className="no-joined-text">Join a community in the Communities page to start connecting.</p>
            ) : (
              <div className="sidebar-community-list">
                {joinedCommunities.map(c => (
                  <Link 
                    key={c.id} 
                    to={`/community/${c.id}`} 
                    className="sidebar-community-item"
                    style={{ '--community-color': c.color }}
                  >
                    <span className="sidebar-comm-emoji">{c.emoji}</span>
                    <span className="sidebar-comm-name">{c.name}</span>
                    <FiChevronRight className="comm-arrow" />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Central Feed Content */}
        <main className="main-viewport-content">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="mobile-bottom-nav glass">
        <NavLink to="/home" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
          <FiHome />
          <span>Home</span>
        </NavLink>
        <NavLink to="/communities" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
          <FiGlobe />
          <span>Explore</span>
        </NavLink>
        <NavLink to="/chat" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
          <FiMessageSquare />
          <span>Chats</span>
        </NavLink>
        <NavLink to="/requests" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
          <div className="mobile-badge-container">
            <FiUserCheck />
            {pendingRequestsCount > 0 && (
              <span className="mobile-badge count-badge">{pendingRequestsCount}</span>
            )}
          </div>
          <span>Requests</span>
        </NavLink>
        <NavLink to="/profile" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
          <Avatar src={currentUser?.profilePicture} name={currentUser?.name} size="small" />
          <span>Profile</span>
        </NavLink>
      </nav>
    </div>
  );
};

export default MainLayout;
