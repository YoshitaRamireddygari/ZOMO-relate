import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AppContext';
import { FiAlertOctagon } from 'react-icons/fi';
import './PageNotFound.css';

const PageNotFound = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const handleGoHome = () => {
    if (currentUser) {
      navigate('/home');
    } else {
      navigate('/');
    }
  };

  return (
    <div className="not-found-wrapper">
      <div className="not-found-glow"></div>
      
      <div className="not-found-card glass anim-scale-up">
        <div className="error-icon-oct">
          <FiAlertOctagon />
        </div>
        <h1>404</h1>
        <h2>Page Not Found</h2>
        <p>The screen you are looking for does not exist or has been relocated.</p>
        <button className="btn btn-primary" onClick={handleGoHome}>
          Go to Home
        </button>
      </div>
    </div>
  );
};

export default PageNotFound;
