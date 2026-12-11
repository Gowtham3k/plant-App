import React from 'react';

export default function GreenBuddyLogo({
  className = 'h-10 w-10',
  variant = 'emerald', // 'emerald' | 'dark'
}) {
  const gradId = variant === 'dark' ? 'gbShieldDark' : 'gbShieldEmerald';
  const veinId = variant === 'dark' ? 'gbGoldGradDark' : 'gbGoldGrad';

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={variant === 'dark' ? '#071710' : '#0D3324'} />
          <stop offset="100%" stopColor={variant === 'dark' ? '#133A2A' : '#2E7D32'} />
        </linearGradient>
        <linearGradient id={veinId} x1="16" y1="14" x2="48" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="55%" stopColor="#EAB308" />
          <stop offset="100%" stopColor="#A7F3D0" />
        </linearGradient>
      </defs>

      {/* Rounded Botanical Crest Shield */}
      <rect x="3" y="3" width="58" height="58" rx="18" fill={`url(#${gradId})`} />
      <rect
        x="4"
        y="4"
        width="56"
        height="56"
        rx="17"
        stroke="#FBBF24"
        strokeOpacity="0.48"
        strokeWidth="1.5"
      />

      {/* Arching Monstera Leaf Forming Stylized Botanical Crest */}
      <path
        d="M32 13C20.5 13 13 21.8 13 33.2C13 43.2 20.6 50.5 31.8 50.5C40.5 50.5 47.4 45.4 49 36.2C49.5 33.4 47.5 31.2 44.8 31.2H33.5C31.9 31.2 30.8 32.3 30.8 33.8C30.8 35.3 32 36.4 33.5 36.4H42.2C40.4 41.6 36.6 44.4 31.7 44.4C24.5 44.4 19.6 39.6 19.6 32.8C19.6 25.1 25.1 19.3 32.5 19.3C36.6 19.3 40 20.8 42.3 23.6C43.3 24.8 45.1 24.9 46.2 23.8C47.3 22.8 47.3 21.1 46.3 19.9C42.9 15.6 37.9 13 32 13Z"
        fill="#A7F3D0"
      />

      {/* Rising Inner Sprout & Gold Central Vein */}
      <path
        d="M27.5 38.5C27.5 31.2 32.2 24.2 40.5 18.5C39.2 27 35 33.8 27.5 38.5Z"
        fill={`url(#${veinId})`}
      />
      <path
        d="M26 42.5C28.2 35.4 32.8 27.6 39.2 20.8"
        stroke="#082419"
        strokeWidth="1.4"
        strokeLinecap="round"
      />

      {/* Luminous Morning Dew Drop Accent */}
      <circle cx="46.5" cy="17.5" r="3" fill="#FDE68A" />
      <circle cx="46.5" cy="17.5" r="5" stroke="#FDE68A" strokeOpacity="0.35" strokeWidth="1" />
    </svg>
  );
}
