import React, { useState } from 'react';
import { CarFront } from 'lucide-react';
import { sanitizeExternalUrl } from '../utils/validators';

interface SafeImageProps {
  src?: string | null;
  alt: string;
  className?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({ src, alt, className = '' }) => {
  const [failed, setFailed] = useState(false);
  const safeSrc = sanitizeExternalUrl(src);

  if (!safeSrc || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#141414] via-[#1B1B1B] to-[#0D0D0D] text-[#A5A5A5] border border-[#252525]/60 ${className}`}
        role="img"
        aria-label={alt}
      >
        <CarFront className="w-10 h-10 text-[#C9A24A]/70 mb-2" />
        <span className="text-xs tracking-wide text-[#A5A5A5] px-4 text-center line-clamp-2">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={safeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
