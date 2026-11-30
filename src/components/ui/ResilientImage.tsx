import { useState } from 'react';
import { Building2 } from 'lucide-react';
import { safeUrl } from '../../lib/format.ts';

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  const [failed, setFailed] = useState(false);
  const validSrc = safeUrl(src);

  if (!validSrc || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-stone-800 via-stone-900 to-[#0C0F14] text-stone-300 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Building2 className="w-8 h-8 text-[#B48A4E] mb-2 opacity-80" strokeWidth={1.3} />
        <span className="font-display text-lg tracking-wide text-stone-200 max-w-xs">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={validSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
