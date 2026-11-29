import { useCallback, useEffect, useRef, useState } from 'react';
import ProductCard from './ProductCard.jsx';

const AUTO_MS = 2800;
const RESUME_MS = 6000;

/** «Ommabop»: o'z-o'zidan yonga suriladigan karusel, markazdagi pizza — katta */
export default function PopularCarousel({ products }) {
  const trackRef = useRef(null);
  const [active, setActive] = useState(0);
  const pausedUntil = useRef(0);
  const activeRef = useRef(0);
  activeRef.current = active;

  const scrollToIndex = useCallback((i, smooth = true) => {
    const track = trackRef.current;
    const card = track?.children[i];
    if (!track || !card) return;
    const left = card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2;
    track.scrollTo({ left, behavior: smooth ? 'smooth' : 'auto' });
  }, []);

  const onScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const center = track.scrollLeft + track.clientWidth / 2;
    let best = 0;
    let dist = Infinity;
    [...track.children].forEach((el, i) => {
      const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - center);
      if (d < dist) { dist = d; best = i; }
    });
    if (best !== activeRef.current) setActive(best);
  };

  useEffect(() => {
    if (products.length < 2) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const id = setInterval(() => {
      if (Date.now() < pausedUntil.current || document.hidden) return;
      const next = (activeRef.current + 1) % products.length;
      scrollToIndex(next, next !== 0);
    }, AUTO_MS);
    return () => clearInterval(id);
  }, [products.length, scrollToIndex]);

  const pause = () => { pausedUntil.current = Date.now() + RESUME_MS; };

  return (
    <div className="popular">
      <div className="popular-track" ref={trackRef} onScroll={onScroll} onPointerDown={pause} onTouchStart={pause} onWheel={pause}>
        {products.map((p, i) => (
          <div key={p.id} className={`popular-slide ${i === active ? 'active' : ''}`}>
            <ProductCard product={p} wide />
          </div>
        ))}
      </div>
      {products.length > 1 && (
        <div className="popular-dots">
          {products.map((p, i) => (
            <button key={p.id} type="button" className={i === active ? 'on' : ''} aria-label={`${i + 1}`} onClick={() => { pause(); scrollToIndex(i); }} />
          ))}
        </div>
      )}
    </div>
  );
}
