import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, useToast } from '../../context/AppContext';
import MainLayout from '../../layouts/MainLayout';
import Modal from '../../components/Modal/Modal';
import { FiUser, FiSlash, FiAlertTriangle, FiLock, FiChevronRight, FiAlertOctagon } from 'react-icons/fi';
import './Settings.css';

const Settings = () => {
  const { currentUser, deleteAccount } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const handleChangePassword = (e) => {
    e.preventDefault();
    if (oldPassword && newPassword) {
      showToast("Password updated successfully!", "success");
      setOldPassword('');
      setNewPassword('');
    }
  };

  const handleDelete = () => {
    deleteAccount();
    setIsDeleteModalOpen(false);
    navigate('/');
  };

  return (
    <MainLayout>
      <div className="settings-page-wrapper anim-fade-in">
        <div className="settings-header">
          <h2>Settings</h2>
          <p>Manage your account privacy, security, and safety preferences.</p>
        </div>

        <div className="settings-grid-layout">
          {/* Menu Options */}
          <div className="settings-menu-panel glass">
            <h3>Quick Links</h3>
            <div className="settings-links-list">
              <div className="settings-row-item" onClick={() => navigate('/edit-profile')}>
                <div className="settings-row-left">
                  <FiUser className="settings-row-icon" />
                  <div>
                    <h5>Edit Profile</h5>
                    <span>Bio, display name, and avatar</span>
                  </div>
                </div>
                <FiChevronRight />
              </div>

              <div className="settings-row-item" onClick={() => navigate('/communities')}>
                <div className="settings-row-left">
                  <FiChevronRight className="settings-row-icon" />
                  <div>
                    <h5>Manage Communities</h5>
                    <span>Toggle relationship communities</span>
                  </div>
                </div>
                <FiChevronRight />
              </div>

              <div className="settings-row-item" onClick={() => navigate('/blocked')}>
                <div className="settings-row-left">
                  <FiSlash className="settings-row-icon" />
                  <div>
                    <h5>Blocked Users</h5>
                    <span>View and manage blocked accounts</span>
                  </div>
                </div>
                <FiChevronRight />
              </div>

              <div className="settings-row-item" onClick={() => navigate('/reports')}>
                <div className="settings-row-left">
                  <FiAlertTriangle className="settings-row-icon" />
                  <div>
                    <h5>Safety Reports</h5>
                    <span>Logs of your submitted safety reports</span>
                  </div>
                </div>
                <FiChevronRight />
              </div>
            </div>
          </div>

          {/* Forms Panel */}
          <div className="settings-forms-panel">
            {/* Change Password */}
            <div className="settings-section-card glass">
              <h3>Change Password</h3>
              <form onSubmit={handleChangePassword} className="settings-change-password-form">
                <div className="input-group">
                  <label className="input-label" htmlFor="oldPassword">Current Password</label>
                  <div className="input-wrapper">
                    <FiLock className="input-icon" />
                    <input 
                      type="password" 
                      id="oldPassword"
                      className="input-field with-icon"
                      placeholder="••••••••"
                      value={oldPassword}
                      onChange={(e) => setOldPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label className="input-label" htmlFor="newPassword">New Password</label>
                  <div className="input-wrapper">
                    <FiLock className="input-icon" />
                    <input 
                      type="password" 
                      id="newPassword"
                      className="input-field with-icon"
                      placeholder="••••••••"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <button type="submit" className="btn btn-secondary btn-full">
                  Update Password
                </button>
              </form>
            </div>

            {/* Danger Zone */}
            <div className="settings-section-card glass danger-zone-card">
              <h3>Danger Zone</h3>
              <p>Permanently remove your account, connections, matches, and logs. This cannot be undone.</p>
              <button className="btn btn-primary delete-btn-danger" onClick={() => setIsDeleteModalOpen(true)}>
                Delete My Account
              </button>
            </div>
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        <Modal 
          isOpen={isDeleteModalOpen} 
          onClose={() => setIsDeleteModalOpen(false)}
          title="Delete Account?"
        >
          <div className="delete-account-confirm-box">
            <div className="delete-warning-icon">
              <FiAlertOctagon />
            </div>
            <h4>Are you absolutely sure?</h4>
            <p>
              This action is permanent and will delete the username <strong>@{currentUser?.username}</strong>, along with all active connections and chat logs.
            </p>
            <div className="delete-modal-actions">
              <button className="btn btn-secondary" onClick={() => setIsDeleteModalOpen(false)}>
                Cancel
              </button>
              <button className="btn btn-primary delete-confirm-btn" onClick={handleDelete}>
                Yes, Delete Account
              </button>
            </div>
          </div>
        </Modal>
      </div>
    </MainLayout>
  );
};

export default Settings;
