import React from 'react';

interface LogoProps {
  light?: boolean;
  className?: string;
}

/** TravelWorld wordmark: an orange compass badge, "travel" in ink and "world" in green italic. */
const Logo: React.FC<LogoProps> = ({ light = false, className = '' }) => (
  <span className={`tw-logo ${light ? 'light' : ''} ${className}`}>
    <svg className="tw-logo-mark" viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="19" fill="#f26b3a" />
      <circle cx="20" cy="20" r="14.5" fill="none" stroke="#fff" strokeWidth="1.6" opacity="0.85" />
      <path d="M20 8.5 L23.2 20 L20 31.5 L16.8 20 Z" fill="#fff" />
      <path d="M20 8.5 L23.2 20 L16.8 20 Z" fill="#ffd7c6" />
      <circle cx="20" cy="20" r="2.1" fill="#f26b3a" />
    </svg>
    <span className="tw-logo-text">
      travel<em>world</em>
    </span>
  </span>
);

export default Logo;
