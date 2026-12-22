import { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTone?: string;
  fallbackLabel?: string;
  loading?: 'lazy' | 'eager';
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTone = '#0D4A3A',
  fallbackLabel,
  loading = 'lazy',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center text-center p-5 text-[#FAF7F0] select-none ${className}`}
        style={{
          background: `radial-gradient(circle at 30% 20%, rgba(212,175,90,0.14), transparent 55%), linear-gradient(160deg, ${fallbackTone}, #09131B)`,
        }}
        role="img"
        aria-label={alt}
      >
        <div className="absolute inset-3 border border-[#D4AF5A]/35 pointer-events-none rounded-sm" />
        <div className="absolute inset-[17px] border border-[#D4AF5A]/15 pointer-events-none rounded-sm" />
        <div className="w-11 h-11 mb-3 border border-[#D4AF5A]/60 rotate-45 flex items-center justify-center">
          <BookOpen className="w-4 h-4 -rotate-45 text-[#D4AF5A]" strokeWidth={1.6} />
        </div>
        {fallbackLabel && (
          <span className="font-amiri text-lg font-bold leading-relaxed line-clamp-2 max-w-[16ch] text-[#F6F1E5] px-2">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
