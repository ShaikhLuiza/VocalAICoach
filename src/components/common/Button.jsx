import React from 'react';

export function Button({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  onClick, 
  disabled = false, 
  className = '', 
  type = 'button',
  icon: Icon
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`btn ${variant} ${size} ${className}`}
    >
      {Icon && <Icon className="btn-icon" size={16} />}
      <span>{children}</span>
    </button>
  );
}
