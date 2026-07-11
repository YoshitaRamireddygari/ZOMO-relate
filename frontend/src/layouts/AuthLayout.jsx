import React from 'react';
import { Link } from 'react-router-dom';
import Toast from '../components/Toast/Toast';
import './AuthLayout.css';

const AuthLayout = ({ children }) => {
  return (
    <div className="auth-layout-container">
      <Toast />
      
      {/* Brand Hero Panel (Desktop Only) */}
      <div className="auth-hero-panel">
        <div className="hero-glow-1"></div>
        <div className="hero-glow-2"></div>
        
        <div className="auth-hero-content anim-float">
          <Link to="/" className="hero-logo">
            RELATE
          </Link>
          <h1 className="hero-title">
            Find the <span className="gradient-text">relationship</span> you're looking for.
          </h1>
          <p className="hero-subtitle">
            Zero location matching. Pure intention-based communities. Connect with people who want the exact same connection as you.
          </p>
          
          <div className="hero-features">
            <div className="hero-feature-item">
              <span className="feature-dot situationship"></span>
              <span>Situationships</span>
            </div>
            <div className="hero-feature-item">
              <span className="feature-dot purerelationship"></span>
              <span>Pure Relationships</span>
            </div>
            <div className="hero-feature-item">
              <span className="feature-dot sneakylink"></span>
              <span>Sneaky Links</span>
            </div>
            <div className="hero-feature-item">
              <span className="feature-dot textationship"></span>
              <span>Textationships</span>
            </div>
          </div>
        </div>
      </div>

      {/* Form Panel */}
      <div className="auth-form-panel">
        <div className="auth-mobile-header">
          <Link to="/" className="mobile-logo">RELATE</Link>
        </div>
        <div className="auth-form-container anim-fade-in">
          {children}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
