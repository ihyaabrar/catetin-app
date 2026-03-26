import React from 'react';

interface LogoProps {
  size?: number;
  animated?: boolean;
}

const Logo: React.FC<LogoProps> = ({ size = 56, animated = false }) => {
  const uid = `lg${size}`;
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={`${uid}a`} x1="0" y1="0" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#818cf8" />
          <stop offset="100%" stopColor="#6366f1" />
        </linearGradient>
        <linearGradient id={`${uid}b`} x1="0" y1="0" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
        <linearGradient id={`${uid}c`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="white" stopOpacity="0.45" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <filter id={`${uid}s`} x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#6366f1" floodOpacity="0.5" />
        </filter>
        <filter id={`${uid}cs`} x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#f59e0b" floodOpacity="0.6" />
        </filter>
      </defs>

      {/* ── Book body ── */}
      <g filter={`url(#${uid}s)`}>
        <rect x="4" y="6" width="30" height="38" rx="5" fill={`url(#${uid}a)`} />
      </g>
      {/* Book spine highlight */}
      <rect x="4" y="6" width="6" height="38" rx="3" fill="white" opacity="0.15" />
      {/* Book top shine */}
      <rect x="4" y="6" width="30" height="14" rx="5" fill={`url(#${uid}c)`} />

      {/* ── Lines on book ── */}
      <rect x="13" y="15" width="16" height="2.5" rx="1.25" fill="white" opacity="0.9">
        {animated && <animate attributeName="width" values="16;18;16" dur="2s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1" />}
      </rect>
      <rect x="13" y="21" width="12" height="2.5" rx="1.25" fill="white" opacity="0.65">
        {animated && <animate attributeName="width" values="12;14;12" dur="2.4s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1" />}
      </rect>
      <rect x="13" y="27" width="14" height="2.5" rx="1.25" fill="white" opacity="0.65">
        {animated && <animate attributeName="width" values="14;16;14" dur="1.8s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1" />}
      </rect>
      <rect x="13" y="33" width="9" height="2.5" rx="1.25" fill="white" opacity="0.45">
        {animated && <animate attributeName="width" values="9;11;9" dur="2.2s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1" />}
      </rect>

      {/* ── Coin ── */}
      <g filter={`url(#${uid}cs)`}>
        <circle cx="39" cy="39" r="13" fill={`url(#${uid}b)`}>
          {animated && (
            <animateTransform attributeName="transform" type="translate"
              values="0,0; 0,-2; 0,0" dur="1.6s" repeatCount="indefinite"
              calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1" additive="sum" />
          )}
        </circle>
      </g>
      {/* Coin inner ring */}
      <circle cx="39" cy="39" r="10" fill="#fcd34d" opacity="0.5">
        {animated && (
          <animateTransform attributeName="transform" type="translate"
            values="0,0; 0,-2; 0,0" dur="1.6s" repeatCount="indefinite"
            calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1" additive="sum" />
        )}
      </circle>
      {/* Coin shine */}
      <ellipse cx="36" cy="35.5" rx="3.5" ry="2.2" fill="white" opacity="0.4" transform="rotate(-25 36 35.5)">
        {animated && (
          <animateTransform attributeName="transform" type="translate"
            values="0,0; 0,-2; 0,0" dur="1.6s" repeatCount="indefinite"
            calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1" additive="sum" />
        )}
      </ellipse>
      {/* Rp text */}
      <text x="39" y="43.5" textAnchor="middle" fontSize="9.5" fontWeight="900"
        fill="#78350f" fontFamily="Inter, Arial, sans-serif" letterSpacing="-0.3">
        Rp
        {animated && (
          <animateTransform attributeName="transform" type="translate"
            values="0,0; 0,-2; 0,0" dur="1.6s" repeatCount="indefinite"
            calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1" additive="sum" />
        )}
      </text>

      {/* ── Sparkles ── */}
      {animated && (
        <>
          <circle cx="6" cy="6" r="1.5" fill="white" opacity="0">
            <animate attributeName="opacity" values="0;0.8;0" dur="2.5s" begin="0.3s" repeatCount="indefinite" />
            <animate attributeName="r" values="1;2;1" dur="2.5s" begin="0.3s" repeatCount="indefinite" />
          </circle>
          <circle cx="50" cy="12" r="1.2" fill="white" opacity="0">
            <animate attributeName="opacity" values="0;0.6;0" dur="2s" begin="1s" repeatCount="indefinite" />
          </circle>
          <circle cx="28" cy="4" r="1" fill="#a5b4fc" opacity="0">
            <animate attributeName="opacity" values="0;0.7;0" dur="1.8s" begin="0.7s" repeatCount="indefinite" />
          </circle>
        </>
      )}
    </svg>
  );
};

export default Logo;
