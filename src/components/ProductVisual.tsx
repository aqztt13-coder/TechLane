import React, { useEffect, useState } from 'react';
import { Cpu } from 'lucide-react';
import type { HardwareSvgType } from '../types/store';
import { sanitizeImageUrl } from '../utils/security';

interface ProductVisualProps {
  image?: string;
  svgType?: HardwareSvgType;
  alt: string;
  className?: string;
}

function HardwareVector({ type }: { type: HardwareSvgType }) {
  switch (type) {
    case 'smartphone-ultra':
      return (
        <svg viewBox="0 0 200 200" className="w-4/5 h-4/5 drop-shadow-md" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="s24Body" x1="50" y1="20" x2="150" y2="180" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
            <linearGradient id="s24Screen" x1="58" y1="26" x2="142" y2="174" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2563EB" />
              <stop offset="55%" stopColor="#1E3A8A" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>
          <rect x="52" y="18" width="96" height="164" rx="14" fill="url(#s24Body)" stroke="#94A3B8" strokeWidth="3" />
          <rect x="58" y="24" width="84" height="152" rx="10" fill="url(#s24Screen)" />
          <circle cx="100" cy="33" r="2.5" fill="#0F172A" />
          {/* Camera rings overlay badge */}
          <g opacity="0.95">
            <circle cx="75" cy="48" r="7" fill="#0F172A" stroke="#CBD5E1" strokeWidth="1.5" />
            <circle cx="75" cy="48" r="3" fill="#2563EB" />
            <circle cx="75" cy="67" r="7" fill="#0F172A" stroke="#CBD5E1" strokeWidth="1.5" />
            <circle cx="75" cy="67" r="3" fill="#38BDF8" />
            <circle cx="75" cy="86" r="7" fill="#0F172A" stroke="#CBD5E1" strokeWidth="1.5" />
          </g>
          {/* Stylus S Pen */}
          <rect x="155" y="42" width="7" height="122" rx="3.5" fill="#1E293B" stroke="#64748B" strokeWidth="1.5" />
          <path d="M158.5 34L155 43H162L158.5 34Z" fill="#FACC15" />
        </svg>
      );
    case 'gaming-laptop':
      return (
        <svg viewBox="0 0 200 200" className="w-4/5 h-4/5 drop-shadow-md" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="rogScreen" x1="35" y1="35" x2="165" y2="120" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1D4ED8" />
              <stop offset="60%" stopColor="#0F172A" />
              <stop offset="100%" stopColor="#1E293B" />
            </linearGradient>
          </defs>
          <rect x="30" y="34" width="140" height="88" rx="8" fill="#0F172A" stroke="#475569" strokeWidth="3" />
          <rect x="37" y="41" width="126" height="74" rx="4" fill="url(#rogScreen)" />
          <path d="M62 88L92 58L114 78L142 54" stroke="#FACC15" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M22 124H178L188 156C189 160 186 164 182 164H18C14 164 11 160 12 156L22 124Z" fill="#1E293B" stroke="#64748B" strokeWidth="2.5" />
          <rect x="44" y="131" width="112" height="16" rx="3" fill="#0F172A" />
          <rect x="78" y="151" width="44" height="9" rx="2" fill="#334155" />
        </svg>
      );
    case 'earbuds':
      return (
        <svg viewBox="0 0 200 200" className="w-4/5 h-4/5 drop-shadow-md" fill="none" aria-hidden="true">
          <rect x="48" y="88" width="104" height="72" rx="28" fill="#1E293B" stroke="#475569" strokeWidth="3" />
          <path d="M48 118H152" stroke="#334155" strokeWidth="2" />
          <circle cx="100" cy="128" r="3" fill="#2563EB" />
          {/* Left & right buds */}
          <ellipse cx="74" cy="70" rx="18" ry="24" fill="#0F172A" stroke="#64748B" strokeWidth="2.5" />
          <circle cx="74" cy="64" r="6" fill="#334155" stroke="#94A3B8" strokeWidth="1.5" />
          <ellipse cx="126" cy="70" rx="18" ry="24" fill="#0F172A" stroke="#64748B" strokeWidth="2.5" />
          <circle cx="126" cy="64" r="6" fill="#334155" stroke="#94A3B8" strokeWidth="1.5" />
          <circle cx="74" cy="88" r="8" fill="#2563EB" />
          <circle cx="126" cy="88" r="8" fill="#2563EB" />
        </svg>
      );
    case 'smartwatch-round':
      return (
        <svg viewBox="0 0 200 200" className="w-4/5 h-4/5 drop-shadow-md" fill="none" aria-hidden="true">
          <rect x="74" y="18" width="52" height="36" rx="10" fill="#F97316" />
          <rect x="74" y="146" width="52" height="36" rx="10" fill="#F97316" />
          <rect x="52" y="46" width="96" height="108" rx="28" fill="#334155" stroke="#94A3B8" strokeWidth="3" />
          <circle cx="100" cy="100" r="40" fill="#0F172A" stroke="#475569" strokeWidth="3" />
          <circle cx="100" cy="100" r="31" stroke="#2563EB" strokeWidth="4" strokeDasharray="150 45" strokeLinecap="round" />
          <path d="M100 82V100L114 108" stroke="#FACC15" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="148" y="88" width="7" height="24" rx="3" fill="#F97316" />
        </svg>
      );
    case 'controller':
      return (
        <svg viewBox="0 0 200 200" className="w-4/5 h-4/5 drop-shadow-md" fill="none" aria-hidden="true">
          <path
            d="M42 74C42 60 54 52 68 52H132C146 52 158 60 158 74L172 134C175 147 164 158 152 152L130 132H70L48 152C36 158 25 147 28 134L42 74Z"
            fill="#1E293B"
            stroke="#64748B"
            strokeWidth="3"
          />
          <rect x="76" y="64" width="48" height="28" rx="6" fill="#0F172A" stroke="#2563EB" strokeWidth="2.5" />
          <circle cx="74" cy="112" r="12" fill="#0F172A" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="126" cy="112" r="12" fill="#0F172A" stroke="#94A3B8" strokeWidth="2" />
          <path d="M56 80H68M62 74V86" stroke="#E2E8F0" strokeWidth="3" strokeLinecap="round" />
          <circle cx="140" cy="74" r="3.5" fill="#2563EB" />
          <circle cx="148" cy="82" r="3.5" fill="#FACC15" />
          <circle cx="132" cy="82" r="3.5" fill="#38BDF8" />
          <circle cx="140" cy="90" r="3.5" fill="#F43F5E" />
        </svg>
      );
    case 'gan-charger':
      return (
        <svg viewBox="0 0 200 200" className="w-4/5 h-4/5 drop-shadow-md" fill="none" aria-hidden="true">
          <rect x="44" y="64" width="30" height="14" rx="4" fill="#94A3B8" />
          <rect x="44" y="122" width="30" height="14" rx="4" fill="#94A3B8" />
          <rect x="66" y="42" width="90" height="116" rx="18" fill="#1E293B" stroke="#475569" strokeWidth="3" />
          <rect x="132" y="62" width="12" height="26" rx="4" fill="#2563EB" />
          <rect x="132" y="96" width="12" height="26" rx="4" fill="#2563EB" />
          <rect x="132" y="128" width="12" height="14" rx="3" fill="#64748B" />
          <path d="M103 74L87 102H99L94 126L112 96H100L103 74Z" fill="#FACC15" />
        </svg>
      );
    case 'mouse':
      return (
        <svg viewBox="0 0 200 200" className="w-4/5 h-4/5 drop-shadow-md" fill="none" aria-hidden="true">
          <rect x="62" y="28" width="76" height="144" rx="38" fill="#1E293B" stroke="#475569" strokeWidth="3" />
          <path d="M100 28V84" stroke="#475569" strokeWidth="2.5" />
          <path d="M62 84H138" stroke="#334155" strokeWidth="2" />
          <rect x="94" y="48" width="12" height="26" rx="6" fill="#94A3B8" />
          <rect x="54" y="96" width="10" height="32" rx="5" fill="#2563EB" />
          <circle cx="100" cy="136" r="5" fill="#334155" />
        </svg>
      );
    case 'powerbank':
      return (
        <svg viewBox="0 0 200 200" className="w-4/5 h-4/5 drop-shadow-md" fill="none" aria-hidden="true">
          <rect x="54" y="26" width="92" height="148" rx="16" fill="#334155" stroke="#94A3B8" strokeWidth="3" />
          <rect x="64" y="38" width="72" height="124" rx="10" fill="#1E293B" />
          <rect x="74" y="54" width="52" height="34" rx="6" fill="#0F172A" stroke="#2563EB" strokeWidth="2" />
          <path d="M103 60L93 72H101L98 83L109 70H101L103 60Z" fill="#FACC15" />
          <circle cx="84" cy="142" r="3" fill="#2563EB" />
          <circle cx="95" cy="142" r="3" fill="#2563EB" />
          <circle cx="106" cy="142" r="3" fill="#2563EB" />
          <circle cx="117" cy="142" r="3" fill="#64748B" />
        </svg>
      );
    case 'handheld':
    default:
      return (
        <svg viewBox="0 0 200 200" className="w-4/5 h-4/5 drop-shadow-md" fill="none" aria-hidden="true">
          <rect x="16" y="54" width="168" height="92" rx="24" fill="#1E293B" stroke="#475569" strokeWidth="3" />
          <rect x="52" y="64" width="96" height="72" rx="8" fill="#0F172A" stroke="#2563EB" strokeWidth="2.5" />
          <path d="M74 114L94 90L110 106L128 84" stroke="#FACC15" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="34" cy="84" r="9" fill="#0F172A" stroke="#94A3B8" strokeWidth="2" />
          <path d="M30 112H38M34 108V116" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="166" cy="112" r="9" fill="#0F172A" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="166" cy="78" r="3" fill="#2563EB" />
          <circle cx="173" cy="85" r="3" fill="#FACC15" />
          <circle cx="159" cy="85" r="3" fill="#38BDF8" />
          <circle cx="166" cy="92" r="3" fill="#F43F5E" />
        </svg>
      );
  }
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  image,
  svgType,
  alt,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);
  const safeImage = sanitizeImageUrl(image);

  useEffect(() => {
    setImgError(false);
  }, [safeImage]);

  if (safeImage && !imgError) {
    return (
      <img
        src={safeImage}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  if (svgType) {
    return (
      <div
        className={`w-full h-full flex items-center justify-center bg-gradient-to-br from-[#EFF1F4] via-[#E5E9F0] to-[#DCE3EE] dark:from-slate-800 dark:via-slate-800 dark:to-slate-900 ${className}`}
        role="img"
        aria-label={alt}
      >
        <HardwareVector type={svgType} />
      </div>
    );
  }

  return (
    <div
      className={`w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#EFF1F4] to-[#DBE1FF] dark:from-slate-800 dark:to-slate-900 p-4 text-center ${className}`}
      role="img"
      aria-label={alt}
    >
      <Cpu className="w-10 h-10 text-[#2563EB]" aria-hidden="true" />
      <span className="text-xs font-semibold text-[#191C1E] dark:text-slate-200 line-clamp-2">
        {alt}
      </span>
    </div>
  );
};
