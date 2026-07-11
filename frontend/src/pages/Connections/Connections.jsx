import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, useUser, useCommunities } from '../../context/AppContext';
import MainLayout from '../../layouts/MainLayout';
import Avatar from '../../components/Avatar/Avatar';
import Badge from '../../components/Badge/Badge';
import { FiMessageSquare, FiUser, FiHeart } from 'react-icons/fi';
import './Connections.css';

const Connections = () => {
  const { currentUser } = useAuth();
  const { connections, users } = useUser();
  const { communities } = useCommunities();
  const navigate = useNavigate();

  // Find active matches
  const activeConnections = connections
    .map(conn => {
      const otherUsername = conn.usernames.find(u => u !== currentUser?.username);
      const otherUser = users.find(u => u.username === otherUsername);
      const comm = communities.find(c => c.id === conn.communityId);
      return {
        ...conn,
        otherUser,
        community: comm
      };
    })
    .filter(c => c.otherUser); // verify user exists

  return (
    <MainLayout>
      <div className="connections-page-wrapper anim-fade-in">
        <div className="connections-header">
          <h2>My Connections</h2>
          <p>These are the members you have connected with. You can chat with them anytime.</p>
        </div>

        {activeConnections.length === 0 ? (
          <div className="empty-connections-card glass">
            <div className="empty-heart-circle">
              <FiHeart />
            </div>
            <h3>No Connections Yet</h3>
            <p>
              Your connections will appear here once you accept received requests or other members accept yours.
            </p>
            <button className="btn btn-primary" onClick={() => navigate('/communities')}>
              Browse Communities
            </button>
          </div>
        ) : (
          <div className="connections-grid-list">
            {activeConnections.map(conn => (
              <div 
                key={conn.id} 
                className="connection-item-card glass-interactive"
                onClick={() => navigate(`/user/${conn.otherUser.username}`)}
              >
                <div className="conn-card-head">
                  <Avatar src={conn.otherUser.profilePicture} name={conn.otherUser.name} size="large" />
                  <div className="conn-card-info">
                    <h4>{conn.otherUser.name}</h4>
                    <span>@{conn.otherUser.username}</span>
                  </div>
                </div>

                <p className="conn-card-bio">{conn.otherUser.bio}</p>

                <div className="conn-card-community">
                  <span className="conn-comm-label">Connected in:</span>
                  {conn.community && (
                    <Badge name={conn.community.name} type={conn.community.id} />
                  )}
                </div>

                <div className="conn-card-actions" onClick={(e) => e.stopPropagation()}>
                  <button 
                    className="btn btn-primary btn-sm"
                    onClick={() => navigate(`/chat/${conn.id}`)}
                  >
                    <FiMessageSquare /> Chat
                  </button>
                  <button 
                    className="btn btn-secondary btn-sm"
                    onClick={() => navigate(`/user/${conn.otherUser.username}`)}
                  >
                    <FiUser /> Profile
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default Connections;
