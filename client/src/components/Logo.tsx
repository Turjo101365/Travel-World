import React from 'react';

interface LogoProps {
  light?: boolean;
  className?: string;
}

/** TravelWorld logo: a terracotta sun rising over a cobalt horizon with a winding sand path, plus a serif wordmark. */
export const LogoMark: React.FC<{ size?: number }> = ({ size = 38 }) => (
  <svg className="tw-logo-mark" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    <rect width="48" height="48" rx="13" fill="#1f4bb0" />
    <circle cx="24" cy="25" r="10" fill="#c4552e" />
    <rect x="0" y="27" width="48" height="21" fill="#1f4bb0" />
    <path d="M6 31 H42" stroke="#f5ede0" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M24 33 C 30 36, 16 39, 22 44" stroke="#f5ede0" strokeWidth="2.4" strokeLinecap="round" fill="none" />
  </svg>
);

const Logo: React.FC<LogoProps> = ({ light = false, className = '' }) => (
  <span className={`tw-logo ${light ? 'light' : ''} ${className}`}>
    <LogoMark />
    <span className="tw-logo-text">
      Travel<em>World</em>
    </span>
  </span>
);

export default Logo;
