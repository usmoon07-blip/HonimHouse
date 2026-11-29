import { useRef, useState } from 'react';
import { useStore } from '../store/StoreContext.jsx';
import { LANGS } from '../lib/i18n.js';
import { haptic } from '../lib/telegram.js';

const SLIDES = [
  { emoji: '🍕', title: 'ob1Title', text: 'ob1Text', tone: 'red' },
  { emoji: '📱', title: 'ob2Title', text: 'ob2Text', tone: 'blue' },
  { emoji: '❤️', title: 'ob3Title', text: 'ob3Text', tone: 'gold' },
];

export default function Onboarding({ onDone }) {
  const { t, lang, setLang } = useStore();
  const [index, setIndex] = useState(0);
  const startX = useRef(null);
  const last = index === SLIDES.length - 1;

  const next = () => {
    haptic.light();
    if (last) onDone();
    else setIndex((i) => i + 1);
  };

  return (
    <div
      className="onboarding"
      onTouchStart={(e) => { startX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (startX.current == null) return;
        const dx = e.changedTouches[0].clientX - startX.current;
        if (dx < -50 && !last) setIndex((i) => i + 1);
        if (dx > 50 && index > 0) setIndex((i) => i - 1);
        startX.current = null;
      }}
    >
      <div className="pattern-band" aria-hidden />
      <div className="onboarding-top">
        <div className="lang-mini">
          {LANGS.map((l) => (
            <button key={l.id} type="button" className={lang === l.id ? 'on' : ''} onClick={() => setLang(l.id)}>{l.short}</button>
          ))}
        </div>
        <button type="button" className="onboarding-skip" onClick={onDone}>{t('skip')}</button>
      </div>

      <div className="onboarding-track" style={{ transform: `translateX(-${index * 100}%)` }}>
        {SLIDES.map((s, i) => (
          <div className="onboarding-slide" key={s.title}>
            <div className={`onboarding-visual tone-${s.tone}`}>
              {i === 0 ? <img src="/logo.png" alt="Honim House" className="ob-logo" /> : null}
              <span className={i === 0 ? 'ob-emoji small' : 'ob-emoji'}>{s.emoji}</span>
            </div>
            <h1>{t(s.title)}</h1>
            <p>{t(s.text)}</p>
          </div>
        ))}
      </div>

      <div className="onboarding-footer">
        <div className="dots">
          {SLIDES.map((s, i) => (
            <button key={s.title} type="button" className={i === index ? 'on' : ''} onClick={() => setIndex(i)} aria-label={`${i + 1}`} />
          ))}
        </div>
        <button type="button" className="btn btn-primary btn-block btn-lg" onClick={next}>
          {last ? t('start') : t('next')}
        </button>
      </div>
    </div>
  );
}
