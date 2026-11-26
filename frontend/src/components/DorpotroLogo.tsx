import React from 'react';

interface DorpotroLogoProps {
  className?: string;
  size?: number;
}

export default function DorpotroLogo({ className = '', size = 36 }: DorpotroLogoProps) {
  return (
    <div className={`flex items-center gap-2.5 select-none cursor-pointer ${className}`}>
      <div
        className="relative flex items-center justify-center shrink-0"
        style={{ width: size, height: size }}
      >
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full relative z-10"
          style={{ filter: 'drop-shadow(0 1px 2px rgba(3,22,54,0.16))' }}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="logo-shield-grad" x1="18" y1="8" x2="82" y2="90" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="55%" stopColor="#eef3f9" />
              <stop offset="100%" stopColor="#d5dfec" />
            </linearGradient>
            <radialGradient id="gold-radial-grad" cx="44%" cy="36%" r="60%">
              <stop offset="0%" stopColor="#FEF9C3" />
              <stop offset="48%" stopColor="#FACC15" />
              <stop offset="100%" stopColor="#D97706" />
            </radialGradient>
            <linearGradient id="logo-lens-grad" x1="54" y1="50" x2="70" y2="66" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#dbeafe" />
            </linearGradient>
          </defs>
          <path
            d="M50 89C71 78 83 61 83 39V16.5L50 7L17 16.5V39C17 61 29 78 50 89Z"
            fill="url(#logo-shield-grad)"
            stroke="#031636"
            strokeWidth="3.6"
            strokeLinejoin="round"
          />
          <path
            d="M50 83.2C67.8 73.8 78 58.6 78 39V20.2L50 12.2L22 20.2V39C22 58.6 32.2 73.8 50 83.2Z"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.8"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle
            cx="50"
            cy="46.5"
            r="20.5"
            fill="url(#gold-radial-grad)"
            stroke="#B45309"
            strokeOpacity="0.32"
            strokeWidth="1.4"
          />
          <rect
            x="37.5"
            y="32"
            width="23"
            height="27.5"
            rx="3.2"
            fill="#ffffff"
            stroke="#047857"
            strokeWidth="2.4"
          />
          <line
            x1="42.5"
            y1="38.2"
            x2="55.5"
            y2="38.2"
            stroke="#cbd5e1"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <rect x="43" y="46.5" width="4.5" height="8.5" rx="1.2" fill="#059669" />
          <rect x="50.5" y="41.5" width="4.5" height="13.5" rx="1.2" fill="#4F46E5" />
          <line x1="67" y1="63.5" x2="77.5" y2="74" stroke="#031636" strokeWidth="4.4" strokeLinecap="round" />
          <circle cx="62" cy="58.5" r="8.6" fill="url(#logo-lens-grad)" stroke="#031636" strokeWidth="3" />
          <path d="M57.6 55.6C58.8 53.9 60.8 53.2 62.8 53.5" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </div>

      {/* Platform Name Typography — Original font, 1 uniform color */}
      <div className="flex flex-col text-left">
        <div className="flex items-center leading-none">
          <span className="font-display font-black text-primary text-[19px] tracking-tight" style={{ color: '#031636' }}>
            DORPOTRO.BD
          </span>
        </div>
        <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest leading-none mt-1">
          e-GP Tender Portal
        </span>
      </div>
    </div>
  );
}
