import React from 'react';

export function Card({ children, className = '', glow = false }) {
  return (
    <div className={`card ${glow ? 'card-glow' : ''} ${className}`}>
      {children}
    </div>
  );
}
