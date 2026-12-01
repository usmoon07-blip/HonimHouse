import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ArrowLeft, LocateFixed, MapPin, Search, X } from 'lucide-react';
import { getLocation, haptic, setBackButton } from '../lib/telegram.js';
import { useStore } from '../store/StoreContext.jsx';

const TASHKENT = [41.3111, 69.2797];
const NOMINATIM = 'https://nominatim.openstreetmap.org';

/** Nominatim javobidan qisqa manzil: "ko'cha, uy, mahalla, tuman" */
function shortName(item) {
  const a = item?.address || {};
  const street = [a.road || a.pedestrian || a.neighbourhood, a.house_number].filter(Boolean).join(', ');
  const area = a.suburb || a.city_district || a.quarter || a.village || a.town;
  const city = a.city || a.state;
  const parts = [street, area, city].filter(Boolean);
  return parts.length ? [...new Set(parts)].join(', ') : (item?.display_name || '').split(',').slice(0, 3).join(',');
}

const uniq = (arr) => [...new Set(arr.filter(Boolean))];

async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(String(res.status));
  return res.json();
}

/* ---- Qidiruv manbalari. Hammasi { id, lat, lon, title, subtitle } qaytaradi ---- */

// Yandex Geocoder — O'zbekistonda eng to'liq. Admin → Sozlamalar'da kalit qo'yilsa ishlaydi
async function yandexSearch(q, key, lang) {
  const qs = new URLSearchParams({
    apikey: key, geocode: q, format: 'json', results: '8',
    lang: lang === 'ru' ? 'ru_RU' : lang === 'en' ? 'en_US' : 'uz_UZ',
    ll: `${TASHKENT[1]},${TASHKENT[0]}`, spn: '0.8,0.6',
  });
  const data = await getJson(`https://geocode-maps.yandex.ru/1.x/?${qs}`);
  return (data?.response?.GeoObjectCollection?.featureMember || []).map(({ GeoObject: g }, i) => {
    const [lon, lat] = g.Point.pos.split(' ').map(Number);
    return { id: `y${i}-${g.Point.pos}`, lat, lon, title: g.name, subtitle: g.description || '' };
  });
}

async function yandexReverse(lat, lon, key, lang) {
  const qs = new URLSearchParams({
    apikey: key, geocode: `${lon},${lat}`, format: 'json', results: '1', kind: 'house',
    lang: lang === 'ru' ? 'ru_RU' : lang === 'en' ? 'en_US' : 'uz_UZ',
  });
  const data = await getJson(`https://geocode-maps.yandex.ru/1.x/?${qs}`);
  const g = data?.response?.GeoObjectCollection?.featureMember?.[0]?.GeoObject;
  return g ? uniq([g.name, (g.description || '').split(',')[0]]).join(', ') : '';
}

// Photon (komoot) — kalitsiz, yozish davomida taklif beradi, xatolarga chidamli
async function photonSearch(q) {
  const qs = new URLSearchParams({
    q, limit: '8', lat: String(TASHKENT[0]), lon: String(TASHKENT[1]),
    bbox: '55.9,37.1,73.2,45.6', // O'zbekiston
  });
  const data = await getJson(`https://photon.komoot.io/api/?${qs}`);
  return (data?.features || []).map((f) => {
    const p = f.properties || {};
    const [lon, lat] = f.geometry.coordinates;
    const street = [p.street, p.housenumber].filter(Boolean).join(' ');
    const title = uniq([p.name, !p.name && street]).join(', ') || street || p.city || '';
    return {
      id: `p${p.osm_type}${p.osm_id}`, lat, lon, title,
      subtitle: uniq([p.name && street, p.district, p.locality, p.city, p.state]).filter((x) => x !== title).join(', '),
    };
  });
}

// Nominatim — oxirgi zaxira
async function nominatimSearch(q, lang) {
  const qs = new URLSearchParams({ q, format: 'jsonv2', addressdetails: '1', countrycodes: 'uz', limit: '8', 'accept-language': lang });
  const data = await getJson(`${NOMINATIM}/search?${qs}`);
  return data.map((r) => ({ id: `n${r.place_id}`, lat: Number(r.lat), lon: Number(r.lon), title: shortName(r), subtitle: r.display_name }));
}

async function nominatimReverse(lat, lon, lang) {
  const qs = new URLSearchParams({ lat: String(lat), lon: String(lon), zoom: '18', format: 'jsonv2', addressdetails: '1', 'accept-language': lang });
  return shortName(await getJson(`${NOMINATIM}/reverse?${qs}`));
}

/** Manbalarni navbat bilan sinaydi: Yandex (kalit bo'lsa) → Photon → Nominatim */
async function searchAll(q, { key, lang, geoLang }) {
  const tries = [];
  if (key) tries.push(() => yandexSearch(q, key, lang));
  tries.push(() => photonSearch(q));
  tries.push(() => nominatimSearch(q, geoLang));
  for (const run of tries) {
    try {
      const list = (await run()).filter((r) => Number.isFinite(r.lat) && Number.isFinite(r.lon) && r.title);
      if (list.length) return list;
    } catch {
      /* keyingi manbaga o'tamiz */
    }
  }
  return [];
}

/**
 * To'liq ekranli xarita: mijoz manzilni qidiradi yoki xaritani surib
 * o'rtadagi pinni kerakli joyga qo'yadi (boshqa manzilga yetkazish uchun).
 */
export default function MapPicker({ initial, onPick, onClose }) {
  const { t, lang, config } = useStore();
  const mapsKey = config?.mapsKey || '';
  const searchTimer = useRef(null);
  const searchId = useRef(0);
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
        let name = '';
        if (mapsKey) name = await yandexReverse(lat, lng, mapsKey, lang).catch(() => '');
        if (!name) name = await nominatimReverse(lat, lng, geoLang);
        if (id === reqId.current) setLabel(name);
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
      clearTimeout(searchTimer.current);
      off();
      document.body.classList.remove('no-scroll');
      map.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const flyTo = (lat, lng, zoom = 17) => mapRef.current?.flyTo([lat, lng], zoom, { duration: 0.6 });

  const runSearch = async (raw) => {
    const q = raw.trim();
    if (q.length < 3) { setResults(null); return; }
    const id = ++searchId.current;
    setSearching(true);
    const list = await searchAll(q, { key: mapsKey, lang, geoLang });
    if (id !== searchId.current) return;
    setResults(list);
    setSearching(false);
  };

  const onQuery = (v) => {
    setQuery(v);
    clearTimeout(searchTimer.current);
    // Yozib bo'lgach qisqa pauzada o'zi qidiradi
    searchTimer.current = setTimeout(() => runSearch(v), 550);
  };

  const search = (e) => {
    e?.preventDefault();
    clearTimeout(searchTimer.current);
    runSearch(query);
  };

  const pickResult = (r) => {
    clearTimeout(searchTimer.current);
    searchId.current += 1;
    setResults(null);
    setSearching(false);
    setQuery(r.title);
    flyTo(r.lat, r.lon);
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
            onChange={(e) => onQuery(e.target.value)}
            placeholder={t('mapSearch')}
            enterKeyHint="search"
          />
          {query && <button type="button" onClick={() => { clearTimeout(searchTimer.current); searchId.current += 1; setQuery(''); setResults(null); setSearching(false); }} aria-label="clear"><X size={16} /></button>}
        </form>
      </div>

      {(results || searching) && (
        <div className="map-results">
          {searching && <p className="muted small">{t('mapSearching')}</p>}
          {results && !results.length && !searching && <p className="muted small">{t('mapNotFound')}</p>}
          {results?.map((r) => (
            <button type="button" key={r.id} onClick={() => pickResult(r)}>
              <MapPin size={16} />
              <span><b>{r.title}</b>{r.subtitle && <small>{r.subtitle}</small>}</span>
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
