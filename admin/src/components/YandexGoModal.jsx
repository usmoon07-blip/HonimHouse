import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import Modal from './Modal';
import { courierNote, yandexGo } from '../maps';

/** Kompyuterda: telefon bilan skanerlash uchun QR-kod */
export default function YandexGoModal({ order, onClose }) {
  const url = yandexGo(order);
  const note = courierNote(order);
  const [qr, setQr] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    QRCode.toDataURL(url, { width: 280, margin: 1, errorCorrectionLevel: 'M' }).then(setQr).catch(() => setQr(''));
  }, [url]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(note);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  return (
    <Modal wide title={`🚕 Yandex Go — buyurtma #${order.id}`} onClose={onClose}>
      <div className="ygo">
        <div className="ygo__qr">{qr ? <img src={qr} alt="Yandex Go QR" /> : '...'}</div>
        <div className="ygo__info">
          <ol>
            <li>Telefon kamerasi bilan QR-kodni skanerlang</li>
            <li>Yandex Go «Dostavka» bo'limida ochiladi</li>
            <li><b>Qayerga</b> maydonida mijoz lokatsiyasi turadi, <b>Qayerdan</b> — oshxonani tanlang</li>
            <li>«Kuryerga izoh»ga pastdagi matnni qo'ying</li>
          </ol>
          <div className="ygo__coords">📍 {Number(order.latitude).toFixed(6)}, {Number(order.longitude).toFixed(6)}</div>
          <pre className="ygo__note">{note}</pre>
          <div className="ygo__actions">
            <a className="btn btn-primary" href={url} target="_blank" rel="noreferrer">Shu kompyuterda ochish</a>
            <button type="button" className="btn btn-outline" onClick={copy}>{copied ? '✓ Nusxalandi' : '📋 Kuryerga izohni nusxalash'}</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
