import { useState } from 'react';
import { mediaUrl } from '../lib/api.js';

/** Rasm: yuklanguncha shimmer, xato bo'lsa naqshli zaxira fon */
export default function Img({ src, alt = '', className = '', eager = false }) {
  const [state, setState] = useState(src ? 'loading' : 'error');
  return (
    <div className={`img ${state} ${className}`}>
      {state !== 'error' && (
        <img
          src={mediaUrl(src)}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setState('ready')}
          onError={() => setState('error')}
        />
      )}
      {state === 'error' && <img className="img-fallback" src="/rosette-sun.png" alt="" aria-hidden />}
    </div>
  );
}
