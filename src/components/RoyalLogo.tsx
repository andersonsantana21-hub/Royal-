import React from 'react';
import { sanitizeExternalUrl } from '../utils/validators';

interface RoyalLogoProps {
  logoUrl?: string;
  compact?: boolean;
  showWordmark?: boolean;
}

export const RoyalLogo: React.FC<RoyalLogoProps> = ({
  logoUrl,
  compact = false,
  showWordmark = true,
}) => {
  const safeCustomLogo = sanitizeExternalUrl(logoUrl);

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      {safeCustomLogo ? (
        <img
          src={safeCustomLogo}
          alt="Royal Car"
          referrerPolicy="no-referrer"
          className={
            compact ? 'h-8 max-w-[140px] object-contain rounded' : 'h-10 max-w-[180px] object-contain rounded'
          }
        />
      ) : (
        <svg
          width={compact ? 32 : 38}
          height={compact ? 32 : 38}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="shrink-0"
        >
          <rect
            x="2"
            y="2"
            width="60"
            height="60"
            rx="14"
            fill="var(--royal-surface, #111111)"
            stroke="var(--royal-accent, #C9A24A)"
            strokeWidth="2"
          />
          <path d="M18 20L23 12L32 18L41 12L46 20H18Z" fill="var(--royal-accent, #C9A24A)" />
          <rect x="18" y="22" width="28" height="2.6" rx="1.2" fill="var(--royal-accent-light, #E5C77D)" />
          <circle cx="32" cy="10.5" r="2" fill="var(--royal-accent-light, #E5C77D)" />
          <circle cx="22.5" cy="10.5" r="1.5" fill="var(--royal-accent, #C9A24A)" />
          <circle cx="41.5" cy="10.5" r="1.5" fill="var(--royal-accent, #C9A24A)" />
          <path
            d="M20 28H35.5C41.2 28 45 31.2 45 36.2C45 40.4 42.1 43.3 37.6 44.2L45.5 54H38.2L31.1 44.6H26.5V54H20V28ZM26.5 33.2V39.6H34.5C37.2 39.6 38.7 38.3 38.7 36.4C38.7 34.4 37.2 33.2 34.5 33.2H26.5Z"
            fill="#FFFFFF"
          />
        </svg>
      )}
      {showWordmark && (
        <span className="font-display text-lg font-bold tracking-[0.08em] text-white">
          ROYAL <span className="text-royal-accent">CAR</span>
        </span>
      )}
    </span>
  );
};
