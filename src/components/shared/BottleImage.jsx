import React, { useState, useEffect } from 'react';
import { Wine } from 'lucide-react';
import { findBottleImage, getCategoryImageUrl } from '../../services/bottleImageService';

const sizeClasses = {
  sm: 'w-12 h-16',
  md: 'w-16 h-20',
  lg: 'w-24 h-32',
};

export default function BottleImage({ bottle, size = 'md', className = '' }) {
  const [imageUrl, setImageUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const sizeClass = sizeClasses[size] || sizeClasses.md;
  const apiSize = size === 'sm' ? 'Small' : 'Medium';

  useEffect(() => {
    if (!bottle?.name && !bottle?.category) return;

    let cancelled = false;
    setLoading(true);
    setFailed(false);

    // Show category placeholder immediately
    const catUrl = getCategoryImageUrl(bottle.category, apiSize);
    setImageUrl(catUrl);

    // Search for the real product image
    findBottleImage(bottle, apiSize).then((result) => {
      if (cancelled) return;
      if (result) {
        setImageUrl(result.url);
      }
      setLoading(false);
    });

    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bottle?.name, bottle?.category, apiSize]);

  const handleError = () => {
    // Try category fallback
    const catUrl = getCategoryImageUrl(bottle?.category, apiSize);
    if (catUrl && imageUrl !== catUrl) {
      setImageUrl(catUrl);
    } else {
      setFailed(true);
    }
  };

  if (failed || !bottle) {
    return (
      <div className={`${sizeClass} flex items-center justify-center rounded-lg bg-white/5 ${className}`}>
        <Wine size={size === 'sm' ? 16 : size === 'lg' ? 32 : 24} className="text-secondary/40" />
      </div>
    );
  }

  return (
    <div className={`${sizeClass} relative flex items-center justify-center ${className}`}>
      {loading && !imageUrl && (
        <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-white/5">
          <div className="w-4 h-4 border-2 border-gold/30 border-t-gold rounded-full animate-spin" />
        </div>
      )}
      {imageUrl && (
        <img
          src={imageUrl}
          alt={bottle.name || bottle.category}
          className="max-w-full max-h-full object-contain drop-shadow-lg transition-opacity duration-300"
          onLoad={() => setLoading(false)}
          onError={handleError}
          loading="lazy"
          crossOrigin="anonymous"
        />
      )}
    </div>
  );
}
