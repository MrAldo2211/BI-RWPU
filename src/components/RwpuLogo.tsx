import React from 'react';

interface RwpuLogoProps {
  size?: number;
  className?: string;
}

/** Custom geometric emblem inspired by a classic ledger seal and Javanese kawung geometry. */
export const RwpuLogo: React.FC<RwpuLogoProps> = ({ size = 36, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect width="40" height="40" rx="10" fill="#1B4332" />
    <rect x="3" y="3" width="34" height="34" rx="7.5" stroke="#FAF8F4" strokeOpacity="0.22" strokeWidth="1" />
    {/* Outer Kawung Diamond */}
    <path
      d="M20 7.5L32.5 20L20 32.5L7.5 20L20 7.5Z"
      stroke="#FAF8F4"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    {/* Ledger Horizon Bars */}
    <path d="M12.5 20H16.5M23.5 20H27.5" stroke="#FAF8F4" strokeOpacity="0.65" strokeWidth="1.4" strokeLinecap="round" />
    {/* Center Ochre Seal */}
    <path
      d="M20 14.5L25.5 20L20 25.5L14.5 20L20 14.5Z"
      fill="#D97706"
      stroke="#FAF8F4"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
  </svg>
);
