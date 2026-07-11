import React, { useState } from 'react';
import './Avatar.css';

const Avatar = ({ src, name = '?', size = 'medium', status = null, showStatus = false, typing = false }) => {
  const [error, setError] = useState(false);

  // Generate initials
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  // Generate a consistent pseudo-random gradient for fallback
  const getGradient = (text) => {
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      hash = text.charCodeAt(i) + ((hash << 5) - hash);
    }
    const c1 = Math.abs(hash % 360);
    const c2 = (c1 + 120) % 360;
    return `linear-gradient(135deg, hsl(${c1}, 70%, 55%) 0%, hsl(${c2}, 70%, 45%) 100%)`;
  };

  return (
    <div className={`avatar-wrapper ${size} ${typing ? 'typing-border' : ''}`}>
      {src && !error ? (
        <img 
          src={src} 
          alt={name} 
          className="avatar-image" 
          onError={() => setError(true)}
        />
      ) : (
        <div className="avatar-fallback" style={{ background: getGradient(name) }}>
          {initials}
        </div>
      )}
      
      {showStatus && (
        <span className={`status-badge ${status || 'offline'}`} title={status}></span>
      )}
      
      {typing && (
        <div className="typing-dots" title="Typing...">
          <span></span>
          <span></span>
          <span></span>
        </div>
      )}
    </div>
  );
};

export default Avatar;
