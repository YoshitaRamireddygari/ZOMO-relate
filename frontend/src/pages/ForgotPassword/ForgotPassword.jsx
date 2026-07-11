import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthLayout from '../../layouts/AuthLayout';
import { FiMail, FiArrowLeft } from 'react-icons/fi';
import './ForgotPassword.css';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSubmitted(true);
    }
  };

  return (
    <AuthLayout>
      <div className="forgot-form-wrapper">
        <button className="back-link-btn" onClick={() => navigate('/login')}>
          <FiArrowLeft /> Back to Login
        </button>

        {!submitted ? (
          <>
            <h2>Forgot Password?</h2>
            <p className="forgot-subtitle">Enter your email address and we'll send you a link to reset your password.</p>

            <form onSubmit={handleSubmit} className="forgot-form">
              <div className="input-group">
                <label className="input-label" htmlFor="email">Email Address</label>
                <div className="input-wrapper">
                  <FiMail className="input-icon" />
                  <input 
                    type="email" 
                    id="email"
                    className="input-field with-icon"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-full">
                Send Reset Link
              </button>
            </form>
          </>
        ) : (
          <div className="forgot-success-state anim-scale-up">
            <div className="success-icon-circle">✓</div>
            <h2>Check Your Email</h2>
            <p className="forgot-subtitle">
              We've sent a password reset link to <strong>{email}</strong>. Please check your inbox.
            </p>
            <button className="btn btn-primary btn-full" onClick={() => navigate('/reset-password')}>
              Demo: Proceed to Reset Screen
            </button>
          </div>
        )}
      </div>
    </AuthLayout>
  );
};

export default ForgotPassword;
