import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  aspectClass?: string;
  hoverZoom?: boolean;
}

export function SafeImage({
  src,
  alt,
  className = '',
  aspectClass = 'aspect-[4/3]',
  hoverZoom = true,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative overflow-hidden rounded-xl bg-gradient-to-br from-[#231917] via-[#1A1412] to-[#2B1715] border border-amber-200/15 flex flex-col items-center justify-center p-6 text-center ${aspectClass} ${className}`}
        role="img"
        aria-label={alt}
      >
        <BookOpen className="w-8 h-8 text-amber-400/70 mb-2" />
        <p className="text-xs text-stone-300 max-w-[220px] leading-relaxed">{alt}</p>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden rounded-xl bg-[#1A1412] border border-amber-200/15 group ${aspectClass} ${className}`}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover transition-transform duration-500 ease-out ${
          hoverZoom ? 'group-hover:scale-105' : ''
        }`}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
    </div>
  );
}
