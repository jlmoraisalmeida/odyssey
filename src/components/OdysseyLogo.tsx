import React from 'react';

export const OdysseyLogo: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect width="64" height="64" rx="16" fill="#0F1821" />
    <rect
      x="1.5"
      y="1.5"
      width="61"
      height="61"
      rx="14.5"
      stroke="#D4AF6A"
      strokeOpacity="0.32"
      strokeWidth="1.5"
    />
    <path
      d="M14 42c4.5-3.5 9-3.5 13.5 0s9 3.5 13.5 0 6.5-2.8 9-1.5"
      stroke="#5AA3C9"
      strokeWidth="2.6"
      strokeLinecap="round"
    />
    <path
      d="M18 49c3.5-2.4 7-2.4 10.5 0s7 2.4 10.5 0 4.8-1.9 7-1"
      stroke="#2B6282"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <path d="M19 34c2.8 4 7.5 6 13 6s10.2-2 13-6l-2.5-2.5H21.5L19 34z" fill="#D4AF6A" />
    <path d="M32 13v18.5" stroke="#F0E8D8" strokeWidth="2.2" strokeLinecap="round" />
    <path
      d="M32 14c7 2.5 11.5 7 11.5 13.5-4.5-1.4-8.2-1.2-11.5.5V14z"
      fill="#F0E8D8"
      fillOpacity="0.92"
    />
    <path
      d="M32 14c-4.5 2-7.5 5.5-8 10.5 3-1 5.6-1 8 .2V14z"
      fill="#D4AF6A"
      fillOpacity="0.45"
    />
  </svg>
);
