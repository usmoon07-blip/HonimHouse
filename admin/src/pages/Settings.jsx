import { useEffect, useState } from 'react';
import { CreditCard, Save } from 'lucide-react';
import Toggle from '../components/Toggle';
import { api } from '../api';

export default function Settings() {
  const [form, setForm] = useState({ cardNumber: '', cardHolder: '', paymentNote: '', cardEnabled: 'true', extraEnabled: 'false', extraName: '', extraPrice: '', workStart: '09:00', workEnd: '21:00', cashEnabled: 'true', yandexToken: '', yandexTariff: 'express', kitchenAddress: '', kitchenLat: '', kitchenLng: '', kitchenPhone: '', mapsKey: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.settings()
      .then((s) => setForm({ cardNumber: s.cardNumber || '', cardHolder: s.cardHolder || '', paymentNote: s.paymentNote || '', cardEnabled: s.cardEnabled || 'true', extraEnabled: s.extraEnabled || 'false', extraName: s.extraName || '', extraPrice: s.extraPrice || '', workStart: s.workStart || '09:00', workEnd: s.workEnd || '21:00', cashEnabled: s.cashEnabled || 'true', yandexToken: s.yandexToken || '', yandexTariff: s.yandexTariff || 'express', kitchenAddress: s.kitchenAddress || '', kitchenLat: s.kitchenLat || '', kitchenLng: s.kitchenLng || '', kitchenPhone: s.kitchenPhone || '', mapsKey: s.mapsKey || '' }))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    const digits = form.cardNumber.replace(/\D/g, '');
    if (form.cardNumber && (digits.length < 12 || digits.length > 19)) {
      setError("Karta raqami 16 ta raqamdan iborat bo'lishi kerak");
      return;
    }
    setSaving(true);
    try {
      await api.saveSettings(form);
      setMessage("Saqlandi.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const preview = form.cardNumber.replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1 ');

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Sozlamalar</h1>
          <p className="muted">Mijoz naqd (kuryerga) yoki karta orqali to'lashi mumkin. Karta tanlansa — shu kartaga pul o'tkazib, chek rasmini yuboradi.</p>
        </div>
      </div>

      <form className="settings-grid" onSubmit={save}>
        <div className="settings-card">
          <h3>To'lov usullari</h3>
          <Toggle
            checked={form.cashEnabled !== 'false'}
            onChange={(v) => setForm((f) => ({ ...f, cashEnabled: v ? 'true' : 'false' }))}
            label="Naqd pul (kuryerga) — Mini App'da ko'rinsin"
          />
          <h3><CreditCard size={18} /> To'lov kartasi</h3>
          <Toggle
            checked={form.cardEnabled !== 'false'}
            onChange={(v) => setForm((f) => ({ ...f, cardEnabled: v ? 'true' : 'false' }))}
            label="Mini App'da «Karta orqali to'lash» ko'rinsin"
          />
          <div className="form-field">
            <label htmlFor="s-card">Karta raqami (Uzcard / Humo / Visa)</label>
            <input id="s-card" inputMode="numeric" value={form.cardNumber} onChange={set('cardNumber')} placeholder="8600 1234 5678 9012" disabled={loading} />
          </div>
          <div className="form-field">
            <label htmlFor="s-holder">Karta egasining ismi</label>
            <input id="s-holder" value={form.cardHolder} onChange={set('cardHolder')} placeholder="HONIM HOUSE" disabled={loading} />
          </div>
          <div className="form-field">
            <label htmlFor="s-note">Qo'shimcha izoh (ixtiyoriy)</label>
            <textarea id="s-note" rows={3} value={form.paymentNote} onChange={set('paymentNote')} placeholder="Masalan: izohga ismingizni yozing" disabled={loading} />
          </div>
          {error && <div className="error-box">{error}</div>}
          {message && <div className="ok-box">{message}</div>}
          <button type="submit" className="btn btn-primary" disabled={saving || loading}>
            <Save size={16} /> {saving ? 'Saqlanmoqda...' : 'Saqlash'}
          </button>
        </div>

        <div className="settings-card">
          <h3>Ish vaqti (yetkazish)</h3>
          <p className="muted">Mijoz shu oraliqdagi vaqtni tanlaydi. Buyurtma kamida 2 soat oldin beriladi.</p>
          <div className="form-field">
            <label htmlFor="s-ws">Boshlanishi</label>
            <input id="s-ws" type="time" value={form.workStart} onChange={set('workStart')} disabled={loading} />
          </div>
          <div className="form-field">
            <label htmlFor="s-we">Tugashi</label>
            <input id="s-we" type="time" value={form.workEnd} onChange={set('workEnd')} disabled={loading} />
          </div>
          <h3>Savatchadagi qo'shimcha taklif</h3>
          <Toggle
            checked={form.extraEnabled === 'true'}
            onChange={(v) => setForm((f) => ({ ...f, extraEnabled: v ? 'true' : 'false' }))}
            label="Savatchada «qo'shasizmi?» taklifi ko'rinsin"
          />
          <div className="form-field">
            <label htmlFor="s-en">Nomi</label>
            <input id="s-en" value={form.extraName} onChange={set('extraName')} placeholder="Qatiq" disabled={loading} />
          </div>
          <div className="form-field">
            <label htmlFor="s-ep">Narxi (so'm)</label>
            <input id="s-ep" inputMode="numeric" value={form.extraPrice} onChange={set('extraPrice')} placeholder="5000" disabled={loading} />
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving || loading}>
            <Save size={16} /> {saving ? 'Saqlanmoqda...' : 'Saqlash'}
          </button>
        </div>

        <div className="settings-card">
          <h3>🚕 Yandex Dostavka API (ixtiyoriy)</h3>
          <p className="muted"><b>Shart emas:</b> buyurtmalardagi «🚕 Yandex Go» tugmasi YaTT va tokensiz ishlaydi — Yandex Go «Dostavka»ni mijoz lokatsiyasi bilan ochadi. Bu bo'lim faqat YaTT/yuridik shaxs Yandex Dostavka shartnomasi bo'lsa — buyurtmani to'liq avtomatik yuborish uchun.</p>
          <div className="form-field">
            <label htmlFor="s-yt">API token (Yandex Dostavka kabineti → Integratsiya)</label>
            <input id="s-yt" type="password" autoComplete="off" value={form.yandexToken} onChange={set('yandexToken')} placeholder="y0_AgAAAA..." disabled={loading} />
            <small className="muted"><a href="https://dostavka.yandex.uz/account2/integration" target="_blank" rel="noreferrer">Tokenni olish</a></small>
          </div>
          <div className="form-field">
            <label htmlFor="s-tt">Tarif</label>
            <select id="s-tt" value={form.yandexTariff} onChange={set('yandexTariff')} disabled={loading}>
              <option value="express">Ekspress (piyoda/avto kuryer)</option>
              <option value="courier">Kuryer</option>
              <option value="cargo">Yuk</option>
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="s-ka">Oshxona manzili (kuryer shu yerdan oladi)</label>
            <input id="s-ka" value={form.kitchenAddress} onChange={set('kitchenAddress')} placeholder="Toshkent, Chilonzor 9-kvartal, 12-uy" disabled={loading} />
          </div>
          <div className="form-field">
            <label htmlFor="s-kl">Oshxona koordinatalari (kenglik, uzunlik)</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input id="s-kl" value={form.kitchenLat} onChange={set('kitchenLat')} placeholder="41.2856" disabled={loading} />
              <input value={form.kitchenLng} onChange={set('kitchenLng')} placeholder="69.2034" disabled={loading} />
            </div>
            <small className="muted">Google Maps'da oshxonani bosib turing — chiqqan ikki raqamni yozing.</small>
          </div>
          <div className="form-field">
            <label htmlFor="s-kp">Oshxona telefoni</label>
            <input id="s-kp" value={form.kitchenPhone} onChange={set('kitchenPhone')} placeholder="+998 94 605 44 24" disabled={loading} />
          </div>
          <div className="form-field">
            <label htmlFor="s-mk">Xarita qidiruvi: Yandex Geocoder kaliti (ixtiyoriy)</label>
            <input id="s-mk" autoComplete="off" value={form.mapsKey} onChange={set('mapsKey')} placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" disabled={loading} />
            <small className="muted">Kalit qo'yilsa, mijoz xaritada manzilni Yandex orqali qidiradi (O'zbekistonda eng ko'p manzil topadi). Bo'sh bo'lsa — bepul OpenStreetMap qidiruvi. <a href="https://developer.tech.yandex.ru/services/" target="_blank" rel="noreferrer">Kalitni olish</a></small>
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving || loading}>
            <Save size={16} /> {saving ? 'Saqlanmoqda...' : 'Saqlash'}
          </button>
        </div>

        <div className="card-preview">
          <small>Mijoz ko'radigan karta</small>
          <b>{preview || '0000 0000 0000 0000'}</b>
          <span>{form.cardHolder || 'KARTA EGASI'}</span>
        </div>
      </form>
    </div>
  );
}
