import { useState } from 'react';

interface ResilientImageProps {
  src: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
  label?: string;
}

export function ResilientImage({
  src,
  fallbackSrc,
  alt,
  className = '',
  label,
}: ResilientImageProps) {
  const [currentSrc, setCurrentSrc] = useState(src);
  const [failedCompletely, setFailedCompletely] = useState(false);

  const handleError = () => {
    if (fallbackSrc && currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc);
    } else {
      setFailedCompletely(true);
    }
  };

  if (failedCompletely) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#16151B] via-[#0D0D11] to-[#1A150E] text-[#A6A29A] p-6 text-center ${className}`}
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="mb-3 text-[#D9A441]/70"
        >
          <circle cx="18" cy="18" r="16" stroke="currentColor" strokeWidth="1" />
          <circle cx="18" cy="18" r="6" stroke="currentColor" strokeWidth="1" />
          <path d="M18 2v32M2 18h32" stroke="currentColor" strokeWidth="0.75" opacity="0.5" />
        </svg>
        <span className="font-display text-lg text-[#F4F1EA]/85">{label || alt}</span>
      </div>
    );
  }

  return (
    <img
      src={currentSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={handleError}
      className={className}
    />
  );
}
