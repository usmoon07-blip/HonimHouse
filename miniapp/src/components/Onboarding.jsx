import React, { useRef, useState } from 'react';
import { haptic } from '../telegram.js';

const slides = [
  {
    emoji: '🍕',
    title: 'Sizni ochlik qiynayaptimi?',
    text: 'Biz issiqqina pizzalarni tezkor yetkazamiz.',
    bg: '#FFF3EF',
  },
  {
    emoji: '📱',
    title: 'Bu qanday ishlaydi?',
    text: 'Tanlang, buyurtma bering va rohatlaning.',
    bg: '#FFF8E7',
  },
  {
    emoji: '❤️',
    title: '10,000+ odam',
    text: 'allaqachon biz bilan.',
    bg: '#FFEFF1',
  },
];

export default function Onboarding({ onFinish }) {
  const [index, setIndex] = useState(0);
  const startX = useRef(null);
  const last = index === slides.length - 1;

  const next = () => {
    haptic();
    if (last) onFinish();
    else setIndex((i) => i + 1);
  };

  const onTouchStart = (e) => (startX.current = e.touches[0].clientX);
  const onTouchEnd = (e) => {
    if (startX.current === null) return;
    const dx = e.changedTouches[0].clientX - startX.current;
    if (dx < -50 && !last) setIndex((i) => i + 1);
    if (dx > 50 && index > 0) setIndex((i) => i - 1);
    startX.current = null;
  };

  return (
    <div className="onboarding" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <button className="onboarding-skip" onClick={onFinish}>
        O'tkazib yuborish
      </button>

      <div className="onboarding-track" style={{ transform: `translateX(-${index * 100}%)` }}>
        {slides.map((s) => (
          <div className="onboarding-slide" key={s.title}>
            <div className="onboarding-visual" style={{ background: s.bg }}>
              <span>{s.emoji}</span>
            </div>
            <h1>{s.title}</h1>
            <p>{s.text}</p>
          </div>
        ))}
      </div>

      <div className="onboarding-footer">
        <div className="dots">
          {slides.map((s, i) => (
            <span key={s.title} className={i === index ? 'dot active' : 'dot'} onClick={() => setIndex(i)} />
          ))}
        </div>
        <button className="btn btn-primary btn-lg" onClick={next}>
          {last ? 'Boshla' : 'Keyingisi'}
        </button>
      </div>
    </div>
  );
}
