import React from 'react';
import './Badge.css';

const Badge = ({ name, type, outline = false }) => {
  const getStyle = (communityType) => {
    switch (communityType?.toLowerCase()) {
      case 'platonic':
        return { color: 'var(--color-platonic)', border: 'rgba(58, 134, 200, 0.25)' };
      case 'situationship':
        return { color: 'var(--color-situationship)', border: 'rgba(255, 190, 11, 0.25)' };
      case 'textationship':
        return { color: 'var(--color-textationship)', border: 'rgba(255, 0, 110, 0.25)' };
      case 'sneakylink':
        return { color: 'var(--color-sneakylink)', border: 'rgba(131, 56, 236, 0.25)' };
      case 'microship':
        return { color: 'var(--color-microship)', border: 'rgba(58, 134, 200, 0.25)' };
      case 'purerelationship':
        return { color: 'var(--color-purerelationship)', border: 'rgba(251, 86, 7, 0.25)' };
      case 'benching':
        return { color: 'var(--color-benching)', border: 'rgba(6, 214, 160, 0.25)' };
      default:
        return { color: 'var(--primary-color)', border: 'rgba(255, 59, 107, 0.25)' };
    }
  };

  const styling = getStyle(type);

  return (
    <span 
      className={`relationship-badge ${outline ? 'outline' : ''}`}
      style={{
        '--badge-color': styling.color,
        '--badge-border': styling.border
      }}
    >
      {name}
    </span>
  );
};

export default Badge;
