import { useEffect, useState } from 'react';
import { Layers } from 'lucide-react';

interface ResilientImageProps {
  src?: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
  eager?: boolean;
}

export function ResilientImage({
  src,
  alt,
  fallbackTitle,
  className = '',
  eager = false,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(!src);

  useEffect(() => {
    setHasError(!src);
  }, [src]);

  if (hasError || !src) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-[#0B1224] border border-sky-500/25 text-slate-300 p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="w-12 h-12 rounded-xl bg-[#102046] border border-sky-500/30 flex items-center justify-center mb-3 text-sky-400">
          <Layers className="w-6 h-6" strokeWidth={1.75} />
        </div>
        <p className="text-sm font-medium text-white text-center">{fallbackTitle}</p>
        <p className="text-xs text-slate-400 text-center mt-1 max-w-xs">{alt}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
      loading={eager ? 'eager' : 'lazy'}
    />
  );
}
