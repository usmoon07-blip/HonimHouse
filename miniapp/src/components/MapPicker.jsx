import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ArrowLeft, LocateFixed, MapPin, Search, X } from 'lucide-react';
import { getLocation, haptic, setBackButton } from '../lib/telegram.js';
import { useStore } from '../store/StoreContext.jsx';

const TASHKENT = [41.3111, 69.2797];
const NOMINATIM = 'https://nominatim.openstreetmap.org';

/** Manzil nomini qisqartiradi: "ko'cha, uy, mahalla, tuman" */
function shortName(item) {
  const a = item?.address || {};
  const street = [a.road || a.pedestrian || a.neighbourhood, a.house_number].filter(Boolean).join(', ');
  const area = a.suburb || a.city_district || a.quarter || a.village || a.town;
  const city = a.city || a.state;
  const parts = [street, area, city].filter(Boolean);
  return parts.length ? [...new Set(parts)].join(', ') : (item?.display_name || '').split(',').slice(0, 3).join(',');
}

async function nominatim(path, params, lang) {
  const qs = new URLSearchParams({ format: 'jsonv2', addressdetails: '1', 'accept-language': lang, ...params });
  const res = await fetch(`${NOMINATIM}/${path}?${qs}`);
  if (!res.ok) throw new Error(String(res.status));
  return res.json();
}

/**
 * To'liq ekranli xarita: mijoz manzilni qidiradi yoki xaritani surib
 * o'rtadagi pinni kerakli joyga qo'yadi (boshqa manzilga yetkazish uchun).
 */
export default function MapPicker({ initial, onPick, onClose }) {
  const { t, lang } = useStore();
  const boxRef = useRef(null);
  const mapRef = useRef(null);
  const reverseTimer = useRef(null);
  const reqId = useRef(0);
  const [center, setCenter] = useState(initial ? [initial.latitude, initial.longitude] : TASHKENT);
  const [label, setLabel] = useState('');
  const [resolving, setResolving] = useState(false);
  const [moving, setMoving] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const geoLang = lang === 'en' ? 'en' : lang === 'ru' ? 'ru' : 'uz,ru';

  const reverse = (lat, lng) => {
    clearTimeout(reverseTimer.current);
    const id = ++reqId.current;
    setResolving(true);
    // Nominatim qoidasi: soniyasiga 1 ta so'rovdan oshmaslik — xarita to'xtagach kutamiz
    reverseTimer.current = setTimeout(async () => {
      try {
        const data = await nominatim('reverse', { lat: String(lat), lon: String(lng), zoom: '18' }, geoLang);
        if (id === reqId.current) setLabel(shortName(data));
      } catch {
        if (id === reqId.current) setLabel('');
      } finally {
        if (id === reqId.current) setResolving(false);
      }
    }, 900);
  };

  useEffect(() => {
    const map = L.map(boxRef.current, { zoomControl: false, attributionControl: true }).setView(center, initial ? 17 : 12);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap',
    }).addTo(map);
    map.attributionControl.setPrefix(false);
    map.on('movestart', () => { setMoving(true); setResults(null); });
    map.on('moveend', () => {
      setMoving(false);
      const c = map.getCenter();
      setCenter([c.lat, c.lng]);
      reverse(c.lat, c.lng);
    });
    mapRef.current = map;
    if (initial) reverse(center[0], center[1]);
    const off = setBackButton(onClose);
    document.body.classList.add('no-scroll');
    setTimeout(() => map.invalidateSize(), 50);
    return () => {
      clearTimeout(reverseTimer.current);
      off();
      document.body.classList.remove('no-scroll');
      map.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const flyTo = (lat, lng, zoom = 17) => mapRef.current?.flyTo([lat, lng], zoom, { duration: 0.6 });

  const search = async (e) => {
    e?.preventDefault();
    const q = query.trim();
    if (q.length < 3) return;
    setSearching(true);
    try {
      const data = await nominatim('search', {
        q,
        countrycodes: 'uz',
        limit: '6',
        viewbox: '68.9,41.55,69.65,41.1', // Toshkent atrofi birinchi chiqadi
      }, geoLang);
      setResults(data);
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  };

  const pickResult = (r) => {
    setResults(null);
    setQuery(shortName(r));
    flyTo(Number(r.lat), Number(r.lon));
  };

  const myLocation = async () => {
    setLocating(true);
    try {
      const p = await getLocation();
      flyTo(p.latitude, p.longitude);
    } catch {
      /* ruxsat berilmadi — xaritada qo'lda tanlaydi */
    } finally {
      setLocating(false);
    }
  };

  const confirm = () => {
    haptic.success();
    onPick({ latitude: center[0], longitude: center[1], label });
  };

  return (
    <div className="map-picker">
      <div className="map-box" ref={boxRef} />

      <div className={`map-pin ${moving ? 'lift' : ''}`} aria-hidden>
        <MapPin size={44} strokeWidth={2.2} />
        <span className="map-pin-shadow" />
      </div>

      <div className="map-top">
        <button type="button" className="map-round" onClick={onClose} aria-label="back"><ArrowLeft size={20} /></button>
        <form className="map-search" onSubmit={search}>
          <Search size={17} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('mapSearch')}
            enterKeyHint="search"
          />
          {query && <button type="button" onClick={() => { setQuery(''); setResults(null); }} aria-label="clear"><X size={16} /></button>}
        </form>
      </div>

      {(results || searching) && (
        <div className="map-results">
          {searching && <p className="muted small">{t('mapSearching')}</p>}
          {results && !results.length && !searching && <p className="muted small">{t('mapNotFound')}</p>}
          {results?.map((r) => (
            <button type="button" key={r.place_id} onClick={() => pickResult(r)}>
              <MapPin size={16} />
              <span><b>{shortName(r)}</b><small>{r.display_name}</small></span>
            </button>
          ))}
        </div>
      )}

      <button type="button" className="map-round map-locate" onClick={myLocation} disabled={locating} aria-label={t('myLocation')}>
        <LocateFixed size={21} className={locating ? 'spin' : ''} />
      </button>

      <div className="map-bottom">
        <small>{t('mapHint')}</small>
        <p className="map-address">{moving || resolving ? t('mapResolving') : label || t('mapPointChosen')}</p>
        <button type="button" className="btn btn-primary btn-block" onClick={confirm} disabled={moving}>
          {t('mapConfirm')}
        </button>
      </div>
    </div>
  );
}
