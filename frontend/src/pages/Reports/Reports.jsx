import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useUser } from '../../context/AppContext';
import MainLayout from '../../layouts/MainLayout';
import { FiArrowLeft, FiAlertTriangle, FiInfo } from 'react-icons/fi';
import './Reports.css';

const Reports = () => {
  const { reports, users } = useUser();
  const navigate = useNavigate();

  // Map user profiles to reports
  const reportLogs = reports.map(rep => {
    const userProfile = users.find(u => u.username === rep.reportedUser);
    return {
      ...rep,
      reportedUserProfile: userProfile
    };
  });

  return (
    <MainLayout>
      <div className="reports-page-wrapper anim-fade-in">
        <div className="reports-header-nav">
          <Link to="/settings" className="back-link">
            <FiArrowLeft /> Settings
          </Link>
        </div>

        <div className="reports-header">
          <h2>Safety Reports</h2>
          <p>
            Your filed reports are listed below. Our trust and safety team reviews reports within 24 hours.
          </p>
        </div>

        {reportLogs.length === 0 ? (
          <div className="empty-reports-card glass">
            <FiInfo className="empty-reports-icon" />
            <p>No reports filed</p>
            <span>You haven't reported any profiles. Safety is our priority.</span>
          </div>
        ) : (
          <div className="reports-list-container">
            {reportLogs.map(log => (
              <div key={log.id} className="report-log-item glass">
                <div className="report-log-header">
                  <div className="reported-user-meta">
                    <FiAlertTriangle className="report-alert-icon" />
                    <h4>Reported: @{log.reportedUser}</h4>
                    {log.reportedUserProfile && (
                      <span className="reported-fullname">({log.reportedUserProfile.name})</span>
                    )}
                  </div>
                  <span className="report-date">
                    {new Date(log.timestamp).toLocaleDateString()} at {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                
                <div className="report-log-body">
                  <h5>Reason Submitted:</h5>
                  <p>{log.reason}</p>
                </div>

                <div className="report-log-status">
                  <span className="status-label">Status:</span>
                  <span className="status-badge-pending">Under Review</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default Reports;
