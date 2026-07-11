import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCommunities } from '../../context/AppContext';
import { FiHeart, FiShield, FiSmile, FiCompass, FiArrowRight } from 'react-icons/fi';
import './Landing.css';

const Landing = () => {
  const navigate = useNavigate();
  const { communities } = useCommunities();

  return (
    <div className="landing-container">
      {/* Top Navbar */}
      <nav className="landing-nav glass">
        <div className="nav-logo">RELATE</div>
        <div className="nav-actions">
          <button className="btn btn-text" onClick={() => navigate('/login')}>Login</button>
          <button className="btn btn-primary" onClick={() => navigate('/register')}>Get Started</button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="landing-hero">
        <div className="glow-bg-1"></div>
        <div className="glow-bg-2"></div>
        
        <div className="hero-content anim-fade-in">
          <div className="badge-wrapper anim-float">
            <span className="relationship-tag situationship">🤷 Situationship</span>
            <span className="relationship-tag sneakylink">🤫 Sneaky Link</span>
            <span className="relationship-tag purerelationship">❤️ Pure</span>
          </div>
          
          <h1 className="hero-main-title">
            Find the <span className="gradient-text">relationship</span><br />
            you're looking for.
          </h1>
          
          <p className="hero-lead-text">
            Skip the geographical swipe games. RELATE organizes people into dedicated relationship intention communities. Join the communities that fit your mindset, browse profiles, and connect on mutual expectations.
          </p>

          <div className="hero-cta-group">
            <button className="btn btn-primary btn-lg" onClick={() => navigate('/register')}>
              Create Your Account <FiArrowRight />
            </button>
            <button className="btn btn-secondary btn-lg" onClick={() => navigate('/login')}>
              Sign In
            </button>
          </div>
        </div>
      </section>

      {/* Value Propositions */}
      <section className="landing-features">
        <div className="features-grid">
          <div className="feature-card glass">
            <div className="feature-icon-wrapper">
              <FiCompass />
            </div>
            <h4>Intention First</h4>
            <p>Connect with people who are looking for the exact same connection dynamic, reducing friction and mixed signals.</p>
          </div>
          
          <div className="feature-card glass">
            <div className="feature-icon-wrapper">
              <FiShield />
            </div>
            <h4>Zero Location Traps</h4>
            <p>No distance sliders or geo-fences. Browse members who share your intentions, regardless of arbitrary grid distances.</p>
          </div>

          <div className="feature-card glass">
            <div className="feature-icon-wrapper">
              <FiSmile />
            </div>
            <h4>Pre-Accepted Chats</h4>
            <p>No random direct messages from strangers. Send a connection request, and chat only after mutual acceptance.</p>
          </div>
        </div>
      </section>

      {/* Explore Communities Section */}
      <section className="landing-communities">
        <h2 className="section-title">Explore Intentions</h2>
        <p className="section-subtitle">Each relationship type acts like a separate community. You can join one or more.</p>
        
        <div className="communities-grid">
          {communities.map((comm) => (
            <div 
              key={comm.id} 
              className="landing-comm-card glass-interactive" 
              onClick={() => navigate('/register')}
              style={{ '--comm-color': comm.color }}
            >
              <div className="comm-emoji-circle">{comm.emoji}</div>
              <h4>{comm.name}</h4>
              <p>{comm.description}</p>
              <span className="comm-count">{comm.count}+ active users</span>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-content">
          <span className="footer-logo">RELATE</span>
          <p>© 2026 RELATE. Built for meaningful expectations.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
