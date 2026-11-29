import React, { useEffect, useState } from 'react';

const img = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=600&q=80`;

const stories = [
  { id: 1, title: 'Aksiya', image: img('photo-1513104890138-7c749659a591'), text: 'Har 2-pizzaga 20% chegirma! 🔥' },
  { id: 2, title: 'Yangi', image: img('photo-1565299624946-b28f40a0ae38'), text: 'Yangi ta\'m: Qazi pizza 🇺🇿' },
  { id: 3, title: 'Tezkor', image: img('photo-1574071318508-1cdbab80d002'), text: '30 daqiqada yetkazamiz yoki bepul! ⏱' },
  { id: 4, title: 'Pishloq', image: img('photo-1628840042765-356cda07504e'), text: 'Ikki barobar pishloq — hech qanday qo\'shimcha to\'lovsiz 🧀' },
];

export default function Stories() {
  const [open, setOpen] = useState(null);
  const [seen, setSeen] = useState([]);

  useEffect(() => {
    if (open === null) return undefined;
    setSeen((s) => (s.includes(stories[open].id) ? s : [...s, stories[open].id]));
    const t = setTimeout(() => {
      setOpen((i) => (i !== null && i < stories.length - 1 ? i + 1 : null));
    }, 4000);
    return () => clearTimeout(t);
  }, [open]);

  return (
    <>
      <div className="stories">
        {stories.map((s, i) => (
          <button key={s.id} className="story" onClick={() => setOpen(i)}>
            <span className={seen.includes(s.id) ? 'story-ring seen' : 'story-ring'}>
              <img src={s.image} alt={s.title} />
            </span>
            <span className="story-title">{s.title}</span>
          </button>
        ))}
      </div>

      {open !== null && (
        <div className="story-viewer" onClick={() => setOpen(open < stories.length - 1 ? open + 1 : null)}>
          <div className="story-progress">
            {stories.map((s, i) => (
              <span key={s.id} className="bar">
                <span className={i < open ? 'fill done' : i === open ? 'fill active' : 'fill'} key={`${s.id}-${open}`} />
              </span>
            ))}
          </div>
          <button
            className="story-close"
            onClick={(e) => {
              e.stopPropagation();
              setOpen(null);
            }}
          >
            ✕
          </button>
          <img src={stories[open].image} alt="" />
          <div className="story-text">{stories[open].text}</div>
        </div>
      )}
    </>
  );
}
