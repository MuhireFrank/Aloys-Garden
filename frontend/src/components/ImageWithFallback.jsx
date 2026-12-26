import { useEffect, useRef, useState } from 'react';
import { FALLBACK_IMAGE, resolveImage } from '../assets/placeholderImages.js';

export default function ImageWithFallback({
  src,
  alt,
  className = '',
  imgClassName = '',
  fallback = FALLBACK_IMAGE,
  eager = false,
  children,
}) {
  const resolved = resolveImage(src, fallback);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const imgRef = useRef(null);

  useEffect(() => {
    setLoaded(false);
    setFailed(false);
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) setLoaded(true);
  }, [resolved]);

  return (
    <div className={`relative overflow-hidden bg-mist/20 ${className}`}>
      {!loaded && <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-mist/20 via-ivory to-mist/10" aria-hidden="true" />}
      <img
        ref={imgRef}
        src={failed ? fallback : resolved}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        fetchpriority={eager ? 'high' : undefined}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => {
          if (!failed) setFailed(true);
          setLoaded(true);
        }}
        className={`h-full w-full object-cover transition-all duration-700 ${loaded ? 'opacity-100' : 'opacity-0'} ${imgClassName}`}
      />
      {children}
    </div>
  );
}
