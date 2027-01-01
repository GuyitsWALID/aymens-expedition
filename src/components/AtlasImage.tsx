'use client';

import { useEffect, useRef, useState } from 'react';

interface AtlasImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackBg?: string;
  fallbackAccent?: string;
  loading?: 'eager' | 'lazy';
}

export function AtlasImage({
  src,
  alt,
  className = '',
  fallbackBg = '#241C16',
  fallbackAccent = '#D98A2B',
  loading = 'eager',
}: AtlasImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  // Handle cached / pre-hydration completed images where React misses the native onLoad event
  useEffect(() => {
    setErrored(false);
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  const showFallback = !src || errored;

  return (
    <div
      className="relative h-full w-full overflow-hidden"
      style={{
        background: `radial-gradient(circle at 30% 25%, ${fallbackAccent}35, ${fallbackBg} 75%)`,
      }}
    >
      {!showFallback && (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          loading={loading}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setErrored(true)}
          className={`h-full w-full object-cover transition-opacity duration-300 ${
            loaded ? 'opacity-100' : 'opacity-0'
          } ${className}`}
        />
      )}
      {showFallback && (
        <div className="flex h-full w-full items-center justify-center p-4 text-center">
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#F4EFE6]/70">
            {alt}
          </span>
        </div>
      )}
    </div>
  );
}
