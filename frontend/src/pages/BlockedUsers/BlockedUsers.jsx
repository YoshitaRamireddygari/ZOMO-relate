import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useUser } from '../../context/AppContext';
import MainLayout from '../../layouts/MainLayout';
import Avatar from '../../components/Avatar/Avatar';
import { FiArrowLeft, FiSlash } from 'react-icons/fi';
import './BlockedUsers.css';

const BlockedUsers = () => {
  const { blockedUsers, users, unblockUser } = useUser();
  const navigate = useNavigate();

  // Find users that are blocked
  const blockedList = users.filter(u => blockedUsers.includes(u.username));

  return (
    <MainLayout>
      <div className="blocked-page-wrapper anim-fade-in">
        <div className="blocked-header-nav">
          <Link to="/settings" className="back-link">
            <FiArrowLeft /> Settings
          </Link>
        </div>

        <div className="blocked-header">
          <h2>Blocked Users</h2>
          <p>
            Blocked users cannot view your profile, send you connection requests, or message you.
          </p>
        </div>

        {blockedList.length === 0 ? (
          <div className="empty-blocked-card glass">
            <FiSlash className="empty-blocked-icon" />
            <p>Your block list is empty</p>
            <span>Users you block will be listed here.</span>
          </div>
        ) : (
          <div className="blocked-users-list">
            {blockedList.map(user => (
              <div key={user.username} className="blocked-user-card glass">
                <div className="blocked-user-left">
                  <Avatar src={user.profilePicture} name={user.name} size="medium" />
                  <div className="blocked-user-info">
                    <h4>{user.name}</h4>
                    <span>@{user.username}</span>
                  </div>
                </div>
                
                <button 
                  className="btn btn-secondary btn-sm"
                  onClick={() => unblockUser(user.username)}
                >
                  Unblock
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default BlockedUsers;
