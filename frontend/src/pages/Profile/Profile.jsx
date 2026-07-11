import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, useCommunities } from '../../context/AppContext';
import MainLayout from '../../layouts/MainLayout';
import Avatar from '../../components/Avatar/Avatar';
import Badge from '../../components/Badge/Badge';
import { FiEdit, FiSettings } from 'react-icons/fi';
import './Profile.css';

const Profile = () => {
  const { currentUser } = useAuth();
  const { communities } = useCommunities();
  const navigate = useNavigate();

  const joinedCommunities = communities.filter(c => 
    currentUser?.communities?.includes(c.id)
  );

  return (
    <MainLayout>
      <div className="profile-page-wrapper anim-fade-in">
        <div className="profile-header-actions">
          <h2>My Profile</h2>
          <div className="profile-btn-group">
            <button className="btn btn-secondary" onClick={() => navigate('/edit-profile')}>
              <FiEdit /> Edit Profile
            </button>
            <button className="btn btn-secondary" onClick={() => navigate('/settings')} title="Settings">
              <FiSettings /> Settings
            </button>
          </div>
        </div>

        <div className="profile-details-card glass">
          <div className="profile-main-info">
            <Avatar src={currentUser?.profilePicture} name={currentUser?.name} size="xlarge" />
            <div className="profile-text-details">
              <h3>{currentUser?.name}</h3>
              <span className="username-handle">@{currentUser?.username}</span>
              <div className="profile-demographics">
                <span>{currentUser?.age} Years Old</span>
                <span className="divider">•</span>
                <span>{currentUser?.gender}</span>
              </div>
            </div>
          </div>

          <div className="profile-card-section">
            <h4>Bio</h4>
            <p className="profile-bio-text">{currentUser?.bio}</p>
          </div>

          <div className="profile-card-section">
            <h4>Relationship Communities</h4>
            {joinedCommunities.length === 0 ? (
              <p className="no-tags-text">You haven't joined any communities. Add them in Edit Profile.</p>
            ) : (
              <div className="profile-communities-list">
                {joinedCommunities.map(c => (
                  <div key={c.id} className="profile-comm-badge-wrapper" onClick={() => navigate(`/community/${c.id}`)}>
                    <Badge name={c.name} type={c.id} outline={true} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="profile-card-section">
            <h4>Interests</h4>
            {currentUser?.interests?.length === 0 ? (
              <p className="no-tags-text">No interests selected. Add interests to find matches.</p>
            ) : (
              <div className="profile-interests-list">
                {currentUser?.interests?.map(interest => (
                  <span key={interest} className="profile-interest-tag">
                    {interest}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Profile;
