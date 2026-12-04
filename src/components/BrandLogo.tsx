import React from 'react';

interface BrandLogoProps {
  isKpss?: boolean;
  size?: number;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  isKpss = false,
  size = 32,
  className = '',
}) => {
  const accentColor = isKpss ? '#059669' : '#1d4ed8';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="1.5"
        y="1.5"
        width="37"
        height="37"
        rx="9.5"
        fill="#FAF9F7"
        stroke="#1C1B1A"
        strokeWidth="2.4"
      />
      <path
        d="M10 29H16V23H22V17H28V11"
        stroke="#1C1B1A"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="28" cy="11" r="3.2" fill={accentColor} />
    </svg>
  );
};
