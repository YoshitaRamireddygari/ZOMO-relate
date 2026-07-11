import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthLayout from '../../layouts/AuthLayout';
import { FiLock, FiCheck } from 'react-icons/fi';
import { useToast } from '../../context/AppContext';
import './ResetPassword.css';

const ResetPassword = () => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!password || !confirmPassword) {
      setError("All fields are required");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setError('');
    setSubmitted(true);
    showToast("Password updated successfully!", "success");
  };

  return (
    <AuthLayout>
      <div className="reset-form-wrapper">
        {!submitted ? (
          <>
            <h2>Reset Password</h2>
            <p className="reset-subtitle">Enter your new password below.</p>

            {error && <div className="form-error-alert">{error}</div>}

            <form onSubmit={handleSubmit} className="reset-form">
              <div className="input-group">
                <label className="input-label" htmlFor="password">New Password</label>
                <div className="input-wrapper">
                  <FiLock className="input-icon" />
                  <input 
                    type="password" 
                    id="password"
                    className="input-field with-icon"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label" htmlFor="confirmPassword">Confirm Password</label>
                <div className="input-wrapper">
                  <FiLock className="input-icon" />
                  <input 
                    type="password" 
                    id="confirmPassword"
                    className="input-field with-icon"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-full">
                Reset Password
              </button>
            </form>
          </>
        ) : (
          <div className="reset-success-state anim-scale-up">
            <div className="success-icon-circle">
              <FiCheck />
            </div>
            <h2>Password Reset!</h2>
            <p className="reset-subtitle">
              Your password has been successfully updated. You can now log in using your new credentials.
            </p>
            <button className="btn btn-primary btn-full" onClick={() => navigate('/login')}>
              Go to Login
            </button>
          </div>
        )}
      </div>
    </AuthLayout>
  );
};

export default ResetPassword;
