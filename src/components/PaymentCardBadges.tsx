import React from 'react';
import type { CardNetwork } from '../types/store';

export const QiCardBadge: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span
    dir="ltr"
    className={`inline-flex items-center justify-center rounded-md border border-[#E0E3E6] dark:border-slate-700 bg-[#0F172A] px-1.5 py-0.5 shadow-2xs ${className}`}
    aria-label="Qi Card"
  >
    <svg
      width="54"
      height="20"
      viewBox="0 0 108 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="20" cy="20" r="10" fill="#FACC15" />
      <circle cx="20" cy="20" r="4.5" fill="#0F172A" />
      <path
        d="M23 23L29 29"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <text
        x="68"
        y="25.5"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="17"
        fontWeight="800"
        fontFamily="system-ui, -apple-system, Arial, sans-serif"
        letterSpacing="0.3"
      >
        QiCard
      </text>
    </svg>
  </span>
);

export const MastercardBadge: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span
    dir="ltr"
    className={`inline-flex items-center justify-center rounded-md border border-[#E0E3E6] dark:border-slate-700 bg-white px-2 py-0.5 shadow-2xs ${className}`}
    aria-label="Mastercard"
  >
    <svg
      width="38"
      height="20"
      viewBox="0 0 64 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="24" cy="18" r="12" fill="#EB001B" />
      <circle cx="40" cy="18" r="12" fill="#F79E1B" fillOpacity="0.92" />
    </svg>
  </span>
);

export const VisaBadge: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span
    dir="ltr"
    className={`inline-flex items-center justify-center rounded-md border border-[#E0E3E6] dark:border-slate-700 bg-white px-2 py-0.5 shadow-2xs ${className}`}
    aria-label="Visa"
  >
    <svg
      width="46"
      height="20"
      viewBox="0 0 84 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <text
        x="42"
        y="23"
        textAnchor="middle"
        fill="#1A1F71"
        fontSize="21"
        fontWeight="900"
        fontStyle="italic"
        fontFamily="system-ui, -apple-system, Arial, sans-serif"
        letterSpacing="1"
      >
        VISA
      </text>
    </svg>
  </span>
);

export const CardNetworkBadge: React.FC<{ network: CardNetwork; className?: string }> = ({
  network,
  className = '',
}) => {
  switch (network) {
    case 'QiCard':
      return <QiCardBadge className={className} />;
    case 'Mastercard':
      return <MastercardBadge className={className} />;
    case 'Visa':
      return <VisaBadge className={className} />;
  }
};

export const ElectronicCardLogosRow: React.FC = () => (
  <div className="flex flex-wrap items-center gap-1.5" aria-label="البطاقات المدعومة">
    <QiCardBadge />
    <MastercardBadge />
    <VisaBadge />
  </div>
);
