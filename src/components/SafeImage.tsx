import { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  frameClassName?: string;
  fit?: 'cover' | 'contain';
  fallbackTitle?: string;
  fallbackTone?: string;
  aspectClassName?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  frameClassName = '',
  fit = 'cover',
  fallbackTitle,
  fallbackTone = '#0D4A3A',
  aspectClassName = 'aspect-[4/3]',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        style={{
          background: `linear-gradient(145deg, ${fallbackTone} 0%, #092420 100%)`,
        }}
        className={`relative overflow-hidden flex flex-col items-center justify-center p-6 text-center text-[#FAF7F0] ${aspectClassName} ${className}`}
      >
        <div
          aria-hidden="true"
          className="absolute inset-3 border border-[#D4AF5A]/30 rounded-sm pointer-events-none"
        />
        <BookOpen className="w-7 h-7 text-[#D4AF5A] mb-3 opacity-90" strokeWidth={1.5} />
        <p className="font-serif text-base sm:text-lg leading-relaxed line-clamp-2 max-w-[22ch]">
          {fallbackTitle || alt}
        </p>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-[#ECE5D5] dark:bg-[#192633] flex items-center justify-center ${aspectClassName} ${frameClassName}`}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setFailed(true)}
        className={`${
          fit === 'contain' ? 'max-w-full max-h-full w-auto h-auto object-contain rounded-[2px] shadow-md' : 'w-full h-full object-cover'
        } ${className}`}
      />
    </div>
  );
}
