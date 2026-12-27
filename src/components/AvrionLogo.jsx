import { Link } from 'react-router-dom';

export function AvrionMark({ className = 'w-10 h-10' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="avrionBg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#059669" />
          <stop offset="100%" stopColor="#064E3B" />
        </linearGradient>
        <linearGradient id="avrionLeaf" x1="28" y1="8" x2="48" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#F97316" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#avrionBg)" />
      {/* Fresh leaf */}
      <path d="M35 12 C45 12, 50 19, 48 27 C40 28, 33 23, 35 12 Z" fill="url(#avrionLeaf)" />
      <path d="M35 27 C37 22, 41 18, 45 15" stroke="#FAF8F2" strokeWidth="1.8" strokeLinecap="round" />
      {/* Basket handle */}
      <path d="M22 28 L28 16" stroke="#FAF8F2" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M42 28 L39 22" stroke="#FAF8F2" strokeWidth="3.2" strokeLinecap="round" />
      {/* Basket body */}
      <path
        d="M14 28 H50 L45.5 47 C45 49.5 42.8 51 40.3 51 H23.7 C21.2 51 19 49.5 18.5 47 L14 28 Z"
        fill="#FAF8F2"
      />
      <rect x="12" y="25.5" width="40" height="5" rx="2.5" fill="#FFFFFF" />
      <path d="M24 34 V45 M32 34 V45 M40 34 V45" stroke="#059669" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export default function AvrionLogo({ dark = false, to = '/' }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2 sm:gap-2.5 shrink-0 group">
      <AvrionMark className="w-8 h-8 sm:w-10 sm:h-10 shadow-sm group-hover:scale-105 transition-transform" />
      <div className="leading-tight">
        <span
          className={`font-display font-extrabold tracking-tight text-base sm:text-lg block ${
            dark ? 'text-white' : 'text-emerald-950'
          }`}
        >
          AVRION
        </span>
        <span
          className={`text-[8.5px] sm:text-[9.5px] font-bold tracking-[0.12em] sm:tracking-[0.14em] uppercase block -mt-0.5 ${
            dark ? 'text-amber-300' : 'text-orange-600'
          }`}
        >
          Your Everyday Supermarket
        </span>
      </div>
    </Link>
  );
}
