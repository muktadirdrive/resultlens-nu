import React from 'react';

interface MascotLogoProps {
  size?: number;
  className?: string;
}

export const MascotLogo: React.FC<MascotLogoProps> = ({ size = 36, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="rlGrad" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4338CA" />
          <stop offset="100%" stopColor="#0D9488" />
        </linearGradient>
        <linearGradient id="rlLens" x1="14" y1="14" x2="34" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E0E7FF" />
          <stop offset="100%" stopColor="#CCFBF1" />
        </linearGradient>
      </defs>
      {/* Rounded squircle badge */}
      <rect x="2" y="2" width="44" height="44" rx="14" fill="url(#rlGrad)" />
      {/* Friendly academic owl-lens silhouette */}
      <path
        d="M15 16C15 13.7909 16.7909 12 19 12H29C31.2091 12 33 13.7909 33 16V18.5C34.6569 19.8 35.5 21.8 35.5 24C35.5 30.3513 30.3513 35.5 24 35.5C17.6487 35.5 12.5 30.3513 12.5 24C12.5 21.8 13.3431 19.8 15 18.5V16Z"
        fill="white"
        fillOpacity="0.16"
      />
      {/* Graduation cap brim */}
      <path d="M24 8.5L35 13L24 17.5L13 13L24 8.5Z" fill="#FDE68A" />
      <path d="M32.5 14.2V19.5" stroke="#FDE68A" strokeWidth="1.8" strokeLinecap="round" />
      {/* Twin smart lens eyes */}
      <circle cx="19" cy="24.5" r="5" fill="url(#rlLens)" stroke="white" strokeWidth="1.8" />
      <circle cx="29" cy="24.5" r="5" fill="url(#rlLens)" stroke="white" strokeWidth="1.8" />
      <path d="M23.5 24.5H24.5" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
      {/* Pupils */}
      <circle cx="19.5" cy="24.5" r="1.9" fill="#1E1B4B" />
      <circle cx="29.5" cy="24.5" r="1.9" fill="#1E1B4B" />
      <circle cx="20.2" cy="23.8" r="0.65" fill="white" />
      <circle cx="30.2" cy="23.8" r="0.65" fill="white" />
      {/* Friendly beak / check smile */}
      <path d="M22.2 29.8L24 31.6L25.8 29.8" stroke="#FDE68A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
