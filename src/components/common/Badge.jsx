import React from 'react';

export function Badge({ children, variant = 'default', className = '' }) {
    
  
  return (
    <span className={`badge ${variant} ${className}`}>
      {children}
    </span>
  );
}
