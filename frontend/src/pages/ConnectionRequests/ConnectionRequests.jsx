import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth, useUser, useCommunities } from '../../context/AppContext';
import MainLayout from '../../layouts/MainLayout';
import Avatar from '../../components/Avatar/Avatar';
import Badge from '../../components/Badge/Badge';
import { FiCheck, FiX, FiInfo } from 'react-icons/fi';
import './ConnectionRequests.css';

const ConnectionRequests = () => {
  const { currentUser } = useAuth();
  const { connectionRequests, users, acceptConnectionRequest, rejectConnectionRequest } = useUser();
  const { communities } = useCommunities();
  const navigate = useNavigate();

  // Find incoming requests
  const incoming = connectionRequests
    .filter(req => req.toUsername === currentUser?.username && req.status === 'pending')
    .map(req => {
      const sender = users.find(u => u.username === req.fromUsername);
      const comm = communities.find(c => c.id === req.communityId);
      return { ...req, sender, community: comm };
    });

  // Find sent requests
  const sent = connectionRequests
    .filter(req => req.fromUsername === currentUser?.username && req.status === 'pending')
    .map(req => {
      const receiver = users.find(u => u.username === req.toUsername);
      const comm = communities.find(c => c.id === req.communityId);
      return { ...req, receiver, community: comm };
    });

  return (
    <MainLayout>
      <div className="requests-page-wrapper anim-fade-in">
        <div className="requests-header">
          <h2>Connection Requests</h2>
          <p>Accepting a request opens a private chat channel. Users can only contact you once accepted.</p>
        </div>

        <div className="requests-tabs-container">
          {/* Incoming Requests */}
          <div className="requests-tab-section">
            <h3>Received Requests ({incoming.length})</h3>
            
            {incoming.length === 0 ? (
              <div className="empty-requests-card glass">
                <FiInfo className="empty-info-icon" />
                <p>No pending connection requests received.</p>
                <span>Members must send you a request from inside your joined communities.</span>
              </div>
            ) : (
              <div className="requests-list">
                {incoming.map(req => (
                  <div key={req.id} className="request-item-card glass-interactive" onClick={() => navigate(`/user/${req.sender.username}`)}>
                    <div className="req-item-left">
                      <Avatar src={req.sender.profilePicture} name={req.sender.name} size="large" />
                      <div className="req-item-info">
                        <h4>{req.sender.name}</h4>
                        <span className="req-username">@{req.sender.username} • {req.sender.age} • {req.sender.gender}</span>
                        <p className="req-bio-excerpt">{req.sender.bio}</p>
                        
                        <div className="req-community-tag">
                          <span className="req-tag-label">Requested inside:</span>
                          {req.community && (
                            <Badge name={req.community.name} type={req.community.id} />
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="req-item-actions" onClick={(e) => e.stopPropagation()}>
                      <button 
                        className="btn btn-primary btn-sm"
                        onClick={() => acceptConnectionRequest(req.id)}
                      >
                        <FiCheck /> Accept
                      </button>
                      <button 
                        className="btn btn-secondary btn-sm"
                        onClick={() => rejectConnectionRequest(req.id)}
                      >
                        <FiX /> Decline
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sent Requests */}
          <div className="requests-tab-section">
            <h3>Sent Requests ({sent.length})</h3>
            
            {sent.length === 0 ? (
              <div className="empty-requests-card glass">
                <p>No pending sent requests.</p>
                <span>Browse members in your communities to send requests.</span>
              </div>
            ) : (
              <div className="requests-list-sent">
                {sent.map(req => (
                  <div key={req.id} className="request-item-card sent-card glass" onClick={() => navigate(`/user/${req.receiver.username}`)}>
                    <div className="req-item-left">
                      <Avatar src={req.receiver.profilePicture} name={req.receiver.name} size="medium" />
                      <div className="req-item-info">
                        <h4>{req.receiver.name}</h4>
                        <span className="req-username">@{req.receiver.username}</span>
                        {req.community && (
                          <div className="req-community-tag">
                            <Badge name={req.community.name} type={req.community.id} outline={true} />
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="req-item-actions">
                      <span className="pending-status-text">Pending review</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default ConnectionRequests;
