import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AppContext';
import AuthLayout from '../../layouts/AuthLayout';
import { FiUser, FiLock } from 'react-icons/fi';
import './Login.css';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim()) {
      setError("Username is required");
      return;
    }
    setError('');
    const success = await login(username, password);
    if (success) {
      navigate('/home');
    }
  };

  const handleQuickLogin = async (demoUsername) => {
    const success = await login(demoUsername, 'password');
    if (success) {
      navigate('/home');
    }
  };

  return (
    <AuthLayout>
      <div className="login-form-wrapper">
        <h2>Welcome Back</h2>
        <p className="login-subtitle">Enter your username to access your communities.</p>

        {error && <div className="form-error-alert">{error}</div>}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="input-group">
            <label className="input-label" htmlFor="username">Username</label>
            <div className="input-wrapper">
              <FiUser className="input-icon" />
              <input 
                type="text" 
                id="username"
                className="input-field with-icon"
                placeholder="e.g. me_myself"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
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

          <div className="forgot-password-link">
            <Link to="/forgot-password">Forgot Password?</Link>
          </div>

          <button type="submit" className="btn btn-primary btn-full">
            Log In
          </button>
        </form>

        <p className="switch-auth-text">
          Don't have an account? <Link to="/register">Register Here</Link>
        </p>

        {/* Quick Demo Switcher (Crucial for testing matching intentions!) */}
        <div className="demo-accounts-box glass">
          <h4>Demo Profiles</h4>
          <p>Click any user below to login instantly and browse their matches:</p>
          <div className="demo-users-grid">
            <button className="demo-user-btn" onClick={() => handleQuickLogin('me_myself')}>
              <span>👩‍🎤</span> Taylor (Current User)
            </button>
            <button className="demo-user-btn" onClick={() => handleQuickLogin('sarah_k')}>
              <span>📚</span> Sarah (Platonic)
            </button>
            <button className="demo-user-btn" onClick={() => handleQuickLogin('alex_jones')}>
              <span>🎸</span> Alex (Casual)
            </button>
            <button className="demo-user-btn" onClick={() => handleQuickLogin('liam_smith')}>
              <span>🌹</span> Liam (Commitment)
            </button>
            <button className="demo-user-btn" onClick={() => handleQuickLogin('emily_r')}>
              <span>💬</span> Emily (Textationship)
            </button>
          </div>
        </div>
      </div>
    </AuthLayout>
  );
};

export default Login;
