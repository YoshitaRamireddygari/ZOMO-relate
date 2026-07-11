import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AppContext';
import AuthLayout from '../../layouts/AuthLayout';
import { FiUser, FiLock, FiMail, FiUserPlus } from 'react-icons/fi';
import './Register.css';

const Register = () => {
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !name.trim() || !email.trim() || !password.trim()) {
      setError("All fields are required");
      return;
    }

    // Pattern Matching for Username (alphanumeric and underscores, 3 to 15 characters)
    const usernameRegex = /^[a-zA-Z0-9_]{3,15}$/;
    if (!usernameRegex.test(username.trim())) {
      setError("Username must be between 3 and 15 characters and contain only letters, numbers, or underscores.");
      return;
    }

    // Pattern Matching for Email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setError('');

    const success = await register(username.trim(), name.trim(), email.trim(), password);
    if (success) {
      navigate('/create-profile');
    }
  };

  return (
    <AuthLayout>
      <div className="register-form-wrapper">
        <h2>Join RELATE</h2>
        <p className="register-subtitle">Create your account to join relationship communities.</p>

        {error && <div className="form-error-alert">{error}</div>}

        <form onSubmit={handleSubmit} className="register-form">
          <div className="input-group">
            <label className="input-label" htmlFor="name">Full Name</label>
            <div className="input-wrapper">
              <FiUserPlus className="input-icon" />
              <input 
                type="text" 
                id="name"
                className="input-field with-icon"
                placeholder="e.g. Alex Smith"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="username">Username</label>
            <div className="input-wrapper">
              <FiUser className="input-icon" />
              <input 
                type="text" 
                id="username"
                className="input-field with-icon"
                placeholder="e.g. alex_smith"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
          </div>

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
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="password">Password</label>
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
            Register Account
          </button>
        </form>

        <p className="switch-auth-text">
          Already have an account? <Link to="/login">Log In</Link>
        </p>
      </div>
    </AuthLayout>
  );
};

export default Register;
