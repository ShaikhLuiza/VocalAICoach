import React from 'react';

export function Logo({ size = 36, showText = true, className = '' }) {
  return (
    <div className={`brand-logo-container ${className}`}>
      <div 
        className="logo-icon-box"
        style={{ width: size, height: size }}
      >
        <svg 
          viewBox="0 0 48 48" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
          className="logo-svg"
        >
          <defs>
            <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="50%" stopColor="#818cf8" />
              <stop offset="100%" stopColor="#34d399" />
            </linearGradient>
            <filter id="logoGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          
          {/* Rounded base badge */}
          <rect width="48" height="48" rx="14" fill="#0f172a" stroke="rgba(56, 189, 248, 0.45)" strokeWidth="1.5" />
          
          {/* Sound wave + life spark bars */}
          <rect x="10" y="20" width="4" height="8" rx="2" fill="url(#logoGrad)" />
          <rect x="17" y="14" width="4" height="20" rx="2" fill="url(#logoGrad)" />
          <rect x="24" y="9" width="4" height="30" rx="2" fill="#38bdf8" filter="url(#logoGlow)" />
          <rect x="31" y="15" width="4" height="18" rx="2" fill="url(#logoGrad)" />
          <rect x="38" y="22" width="4" height="4" rx="2" fill="url(#logoGrad)" />
          
          {/* Subtle audio ring */}
          <circle cx="24" cy="24" r="21" stroke="url(#logoGrad)" strokeOpacity="0.3" strokeWidth="1" strokeDasharray="3 3" />
        </svg>
      </div>
      {showText && (
        <div className="logo-text-group">
          <span className="logo-title">
            Voca<span className="logo-accent">Life</span> <span className="logo-ai-tag">AI</span>
          </span>
        </div>
      )}
    </div>
  );
}
