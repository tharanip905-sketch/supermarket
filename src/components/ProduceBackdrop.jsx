// Subtle decorative fruit, vegetable, and leaf line-art illustrations for selected light sections
export default function ProduceBackdrop({ variant = 'green' }) {
  const strokeColor = variant === 'warm' ? '#EA580C' : '#059669';
  const fillColor = variant === 'warm' ? '#FACC15' : '#10B981';

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden select-none opacity-[0.14]">
      {/* Top-left leaf & citrus */}
      <svg
        className="absolute -top-6 -left-6 w-48 h-48"
        viewBox="0 0 200 200"
        fill="none"
      >
        <circle cx="70" cy="70" r="34" fill={fillColor} fillOpacity="0.35" stroke={strokeColor} strokeWidth="2.5" />
        <path d="M70 36 V104 M36 70 H104 M46 46 L94 94 M94 46 L46 94" stroke={strokeColor} strokeWidth="1.5" strokeOpacity="0.6" />
        <path d="M108 42 C132 18, 166 24, 168 54 C146 66, 118 62, 108 42 Z" fill={fillColor} fillOpacity="0.45" stroke={strokeColor} strokeWidth="2" />
      </svg>

      {/* Bottom-right apple / avocado & botanical stem */}
      <svg
        className="absolute -bottom-8 -right-6 w-56 h-56"
        viewBox="0 0 220 220"
        fill="none"
      >
        <path
          d="M110 64 C78 64, 58 92, 62 126 C66 162, 90 184, 110 184 C130 184, 154 162, 158 126 C162 92, 142 64, 110 64 Z"
          fill={fillColor}
          fillOpacity="0.3"
          stroke={strokeColor}
          strokeWidth="2.5"
        />
        <path d="M110 64 C112 44, 128 32, 144 34 C138 50, 126 60, 110 64 Z" fill={strokeColor} fillOpacity="0.45" />
        <circle cx="168" cy="74" r="18" fill="#F97316" fillOpacity="0.35" stroke="#EA580C" strokeWidth="2" />
      </svg>
    </div>
  );
}
