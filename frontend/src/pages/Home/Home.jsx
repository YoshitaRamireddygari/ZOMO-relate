import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth, useUser, useCommunities, useChat } from '../../context/AppContext';
import MainLayout from '../../layouts/MainLayout';
import Avatar from '../../components/Avatar/Avatar';
import Badge from '../../components/Badge/Badge';
import { FiGlobe, FiUsers, FiMessageSquare, FiArrowRight, FiUserPlus } from 'react-icons/fi';
import './Home.css';

const Home = () => {
  const { currentUser } = useAuth();
  const { connectionRequests, connections, users } = useUser();
  const { communities } = useCommunities();
  const { messages } = useChat();
  const navigate = useNavigate();

  // Find user's joined communities
  const joinedCommunities = communities.filter(c => 
    currentUser?.communities?.includes(c.id)
  );

  // Find pending requests received by current user
  const incomingRequests = connectionRequests
    .filter(req => req.toUsername === currentUser?.username && req.status === 'pending')
    .map(req => {
      const sender = users.find(u => u.username === req.fromUsername);
      const comm = communities.find(c => c.id === req.communityId);
      return { ...req, sender, community: comm };
    });

  // Find recent active chats
  const recentChats = connections
    .map(conn => {
      const otherUsername = conn.usernames.find(u => u !== currentUser?.username);
      const otherUser = users.find(u => u.username === otherUsername);
      const connMessages = messages.filter(m => m.connectionId === conn.id);
      const lastMsg = connMessages.length > 0 ? connMessages[connMessages.length - 1] : null;
      return {
        connectionId: conn.id,
        otherUser,
        lastMessage: lastMsg
      };
    })
    .filter(c => c.otherUser)
    .sort((a, b) => {
      const timeA = a.lastMessage ? new Date(a.lastMessage.timestamp).getTime() : 0;
      const timeB = b.lastMessage ? new Date(b.lastMessage.timestamp).getTime() : 0;
      return timeB - timeA;
    })
    .slice(0, 3); // top 3 recent chats

  return (
    <MainLayout>
      <div className="home-dashboard-wrapper anim-fade-in">
        {/* Welcome Section */}
        <section className="dashboard-welcome">
          <h2>Welcome, <span className="gradient-text">{currentUser?.name}</span></h2>
          <p>Browse intentions, connect with expectations, and chat secure.</p>
        </section>

        <div className="dashboard-grid">
          {/* Main Left Column */}
          <div className="dashboard-main-col">
            {/* My Communities Card */}
            <div className="dashboard-section-card glass">
              <div className="section-card-header">
                <h3><FiGlobe /> My Communities</h3>
                <button className="btn btn-text" onClick={() => navigate('/communities')}>
                  Manage <FiArrowRight />
                </button>
              </div>

              {joinedCommunities.length === 0 ? (
                <div className="empty-section-state">
                  <p>You haven't joined any relationship communities yet.</p>
                  <button className="btn btn-primary" onClick={() => navigate('/communities')}>
                    Explore Communities
                  </button>
                </div>
              ) : (
                <div className="joined-communities-grid">
                  {joinedCommunities.map(comm => (
                    <div 
                      key={comm.id} 
                      className="home-comm-card glass-interactive"
                      onClick={() => navigate(`/community/${comm.id}`)}
                      style={{ '--comm-color': comm.color }}
                    >
                      <span className="home-comm-emoji">{comm.emoji}</span>
                      <h4>{comm.name}</h4>
                      <p>{comm.description}</p>
                      <div className="home-comm-footer">
                        <span>Browse Members</span>
                        <FiArrowRight />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Sidebar Column */}
          <div className="dashboard-side-col">
            {/* Incoming Requests Section */}
            {incomingRequests.length > 0 && (
              <div className="dashboard-section-card glass requests-panel">
                <div className="section-card-header">
                  <h3>Connection Requests</h3>
                  <Link to="/requests" className="view-all-link">View All</Link>
                </div>
                
                <div className="home-requests-list">
                  {incomingRequests.slice(0, 2).map(req => (
                    <div key={req.id} className="home-request-card">
                      <div className="request-card-user" onClick={() => navigate(`/user/${req.sender.username}`)}>
                        <Avatar src={req.sender.profilePicture} name={req.sender.name} size="small" />
                        <div className="request-card-info">
                          <h5>{req.sender.name}</h5>
                          {req.community && (
                            <Badge name={req.community.name} type={req.community.id} />
                          )}
                        </div>
                      </div>
                      <div className="request-card-actions">
                        <button 
                          className="btn btn-primary btn-sm" 
                          onClick={() => navigate('/requests')}
                        >
                          Review
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recent Chats Section */}
            <div className="dashboard-section-card glass chats-panel">
              <div className="section-card-header">
                <h3><FiMessageSquare /> Recent Chats</h3>
                <Link to="/chat" className="view-all-link">View All</Link>
              </div>

              {recentChats.length === 0 ? (
                <div className="empty-section-state mini">
                  <p>No active chats.</p>
                  <span>Once your connection request is accepted, your chat logs appear here.</span>
                </div>
              ) : (
                <div className="home-chats-list">
                  {recentChats.map(chat => (
                    <div 
                      key={chat.connectionId} 
                      className="home-chat-row"
                      onClick={() => navigate(`/chat/${chat.connectionId}`)}
                    >
                      <Avatar src={chat.otherUser.profilePicture} name={chat.otherUser.name} size="small" />
                      <div className="home-chat-row-details">
                        <div className="home-chat-row-meta">
                          <h6>{chat.otherUser.name}</h6>
                          {chat.lastMessage && (
                            <span>{new Date(chat.lastMessage.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                          )}
                        </div>
                        <p>{chat.lastMessage ? chat.lastMessage.text : 'Connected! Say hi 👋'}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Home;
