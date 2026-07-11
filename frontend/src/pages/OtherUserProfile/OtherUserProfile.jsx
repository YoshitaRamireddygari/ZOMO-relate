import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth, useUser, useCommunities } from '../../context/AppContext';
import MainLayout from '../../layouts/MainLayout';
import Avatar from '../../components/Avatar/Avatar';
import Badge from '../../components/Badge/Badge';
import Modal from '../../components/Modal/Modal';
import { 
  FiArrowLeft, 
  FiUserPlus, 
  FiCheck, 
  FiMessageSquare, 
  FiSlash, 
  FiAlertTriangle,
  FiClock
} from 'react-icons/fi';
import './OtherUserProfile.css';

const OtherUserProfile = () => {
  const { username } = useParams();
  const { currentUser } = useAuth();
  const { users, getRequestStatus, isConnected, sendConnectionRequest, acceptConnectionRequest, rejectConnectionRequest, blockUser, reportUser } = useUser();
  const { communities } = useCommunities();
  const navigate = useNavigate();

  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  
  const user = users.find(u => u.username === username);

  if (!user) {
    return (
      <MainLayout>
        <div className="profile-error-page">
          <h3>User Not Found</h3>
          <button className="btn btn-primary" onClick={() => navigate('/home')}>
            Back Home
          </button>
        </div>
      </MainLayout>
    );
  }

  // Double check blocking
  const isSelf = currentUser?.username === user.username;

  // Find common communities
  const commonCommunities = communities.filter(c => 
    currentUser?.communities?.includes(c.id) && user.communities.includes(c.id)
  );

  // Find other communities this user is in
  const otherCommunities = communities.filter(c => 
    user.communities.includes(c.id) && !currentUser?.communities?.includes(c.id)
  );

  // Common interests
  const commonInterests = user.interests.filter(i => currentUser?.interests?.includes(i));
  const uniqueInterests = user.interests.filter(i => !currentUser?.interests?.includes(i));

  const reqStatus = getRequestStatus(user.username);
  const connected = isConnected(user.username);

  const handleSendRequest = (communityId) => {
    sendConnectionRequest(user.username, communityId);
  };

  const handleAccept = () => {
    if (reqStatus) acceptConnectionRequest(reqStatus.id);
  };

  const handleReject = () => {
    if (reqStatus) rejectConnectionRequest(reqStatus.id);
  };

  const handleBlock = () => {
    if (window.confirm(`Are you sure you want to block ${user.name}? This will delete any connection and you will no longer see each other.`)) {
      blockUser(user.username);
      navigate('/home');
    }
  };

  const handleReport = (e) => {
    e.preventDefault();
    if (!reportReason.trim()) return;
    reportUser(user.username, reportReason);
    setIsReportModalOpen(false);
    setReportReason('');
  };

  return (
    <MainLayout>
      <div className="other-profile-page-wrapper anim-fade-in">
        {/* Back navigation */}
        <div className="profile-nav-back">
          <button className="back-link-btn" onClick={() => navigate(-1)}>
            <FiArrowLeft /> Back
          </button>
        </div>

        <div className="profile-details-card glass">
          {/* Main profile banner info */}
          <div className="profile-main-info">
            <Avatar src={user.profilePicture} name={user.name} size="xlarge" />
            <div className="profile-text-details">
              <div className="profile-name-header-row">
                <h3>{user.name}</h3>
                {isSelf && <span className="self-profile-tag">You</span>}
              </div>
              <span className="username-handle">@{user.username}</span>
              <div className="profile-demographics">
                <span>{user.age} Years Old</span>
                <span className="divider">•</span>
                <span>{user.gender}</span>
              </div>
            </div>

            {/* Interaction Buttons (Hide if viewing self) */}
            {!isSelf && (
              <div className="profile-interaction-actions">
                {connected ? (
                  <button className="btn btn-primary" onClick={() => navigate('/chat')}>
                    <FiMessageSquare /> Send Message
                  </button>
                ) : reqStatus ? (
                  reqStatus.status === 'pending' ? (
                    reqStatus.fromUsername === currentUser.username ? (
                      <button className="btn btn-secondary" disabled>
                        <FiClock /> Request Sent
                      </button>
                    ) : (
                      <div className="profile-accept-reject-row">
                        <button className="btn btn-primary" onClick={handleAccept}>
                          Accept
                        </button>
                        <button className="btn btn-secondary" onClick={handleReject}>
                          Decline
                        </button>
                      </div>
                    )
                  ) : reqStatus.status === 'rejected' ? (
                    <button className="btn btn-primary" onClick={() => handleSendRequest(commonCommunities[0]?.id || user.communities[0])}>
                      <FiUserPlus /> Reconnect
                    </button>
                  ) : (
                    <button className="btn btn-primary" disabled>Request Pending</button>
                  )
                ) : (
                  /* Connect selection if no requests exist */
                  <div className="profile-connect-dropdown-box">
                    {commonCommunities.length === 0 ? (
                      <div className="no-common-comm-alert">
                        <p>No common communities. Join one of their communities below to connect!</p>
                      </div>
                    ) : (
                      <div className="connect-action-wrapper">
                        <span className="connect-prompt-label">Select community to connect in:</span>
                        <div className="connect-comm-buttons">
                          {commonCommunities.map(c => (
                            <button 
                              key={c.id} 
                              className="btn btn-accent btn-sm"
                              onClick={() => handleSendRequest(c.id)}
                            >
                              Connect as {c.emoji} {c.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Bio Section */}
          <div className="profile-card-section">
            <h4>Bio</h4>
            <p className="profile-bio-text">{user.bio}</p>
          </div>

          {/* Communities Section */}
          <div className="profile-card-section">
            <h4>Relationship Communities</h4>
            
            {/* Common Communities */}
            {commonCommunities.length > 0 && (
              <div className="comm-group">
                <span className="comm-group-label">Mutual Intentions</span>
                <div className="profile-communities-list">
                  {commonCommunities.map(c => (
                    <div key={c.id} onClick={() => navigate(`/community/${c.id}`)}>
                      <Badge name={c.name} type={c.id} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Other Communities */}
            {otherCommunities.length > 0 && (
              <div className="comm-group">
                <span className="comm-group-label">Other Intentions</span>
                <div className="profile-communities-list">
                  {otherCommunities.map(c => (
                    <div key={c.id} className="other-badge-item" onClick={() => navigate(`/communities`)}>
                      <Badge name={c.name} type={c.id} outline={true} />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Interests Section */}
          <div className="profile-card-section">
            <h4>Interests</h4>
            <div className="profile-interests-list">
              {/* Mutual interests highlighted */}
              {commonInterests.map(interest => (
                <span key={interest} className="profile-interest-tag mutual-highlight" title="Shared Interest!">
                  🤝 {interest}
                </span>
              ))}
              {uniqueInterests.map(interest => (
                <span key={interest} className="profile-interest-tag">
                  {interest}
                </span>
              ))}
            </div>
          </div>

          {/* Safety Reporting / Blocking Tools (Hide if self) */}
          {!isSelf && (
            <div className="profile-safety-actions border-top">
              <button className="btn btn-text safety-btn error-text" onClick={handleBlock}>
                <FiSlash /> Block User
              </button>
              <button className="btn btn-text safety-btn warning-text" onClick={() => setIsReportModalOpen(true)}>
                <FiAlertTriangle /> Report User
              </button>
            </div>
          )}
        </div>

        {/* Report User Modal */}
        <Modal 
          isOpen={isReportModalOpen} 
          onClose={() => setIsReportModalOpen(false)}
          title={`Report @${user.username}`}
        >
          <form onSubmit={handleReport} className="report-user-form">
            <p className="report-disclaimer">
              We take safety seriously. Please describe the issue with this profile or behavior.
            </p>
            <div className="input-group">
              <label className="input-label" htmlFor="reason">Reason for Report</label>
              <textarea 
                id="reason"
                className="input-field"
                rows="4"
                placeholder="Spamming, abusive language, mismatch of community expectations..."
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                required
              />
            </div>
            <div className="report-form-buttons">
              <button type="button" className="btn btn-secondary" onClick={() => setIsReportModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary error-bg">
                Submit Report
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </MainLayout>
  );
};

export default OtherUserProfile;
