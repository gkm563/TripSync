import { useEffect, useRef, useState } from 'react';
import { Check, Copy, ExternalLink, QrCode, ShieldCheck, Smartphone } from 'lucide-react';
import { support } from '../../site/config';

const inr = (value: number) => `₹${value.toLocaleString('en-IN')}`;

const buildUpiHref = (amount: number) => {
  const params = new URLSearchParams({
    pa: support.upiId,
    pn: support.payeeName,
    am: amount.toFixed(2),
    cu: 'INR',
    tn: support.upiNote,
  });
  return `upi://pay?${params.toString()}`;
};

export const DonateCard = ({ compact = false }: { compact?: boolean }) => {
  const [amount, setAmount] = useState(support.presets[1].amount);
  const [custom, setCustom] = useState('');
  const [qr, setQr] = useState('');
  const [qrState, setQrState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [toast, setToast] = useState('');
  const toastTimer = useRef<number | null>(null);

  const upiHref = buildUpiHref(amount);

  useEffect(() => {
    let cancelled = false;
    setQrState('loading');

    import('qrcode')
      .then((mod) =>
        mod.toDataURL(upiHref, {
          width: 360,
          margin: 1,
          errorCorrectionLevel: 'M',
          color: { dark: '#0b1220', light: '#ffffff' },
        })
      )
      .then((url) => {
        if (cancelled) return;
        setQr(url);
        setQrState('ready');
      })
      .catch(() => {
        if (!cancelled) setQrState('error');
      });

    return () => {
      cancelled = true;
    };
  }, [upiHref]);

  useEffect(() => () => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
  }, []);

  const notify = (message: string) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 2000);
  };

  const copyUpi = async () => {
    try {
      await navigator.clipboard.writeText(support.upiId);
      notify('UPI ID copied');
    } catch {
      notify(`UPI ID: ${support.upiId}`);
    }
  };

  const pickPreset = (value: number) => {
    setAmount(value);
    setCustom('');
  };

  const onCustom = (raw: string) => {
    const cleaned = raw.replace(/[^\d]/g, '').slice(0, 6);
    setCustom(cleaned);
    if (Number(cleaned) > 0) setAmount(Number(cleaned));
  };

  return (
    <div className={`mk-donate${compact ? ' mk-donate--compact' : ''}`}>
      <div className="mk-donate__main">
        <div className="mk-donate__eyebrow">
          <span className="mk-donate__icon">
            <QrCode aria-hidden="true" />
          </span>
          Optional tip · UPI
        </div>
        <h3>Buy the next deploy a coffee.</h3>
        <p>
          TripSync stays free, with no ads and no subscriptions. A tip is never required and unlocks nothing — it just
          offsets real costs like the one-time Google Play registration fee.
        </p>

        <div className="mk-donate__presets" role="group" aria-label="Choose a tip amount">
          {support.presets.map((preset) => (
            <button
              key={preset.amount}
              type="button"
              className={`mk-chip${amount === preset.amount && !custom ? ' is-active' : ''}`}
              onClick={() => pickPreset(preset.amount)}
              aria-pressed={amount === preset.amount && !custom}
            >
              <strong>{inr(preset.amount)}</strong>
              <span>{preset.label}</span>
            </button>
          ))}
        </div>

        <label className="mk-donate__custom">
          <span>Or a custom amount</span>
          <span className="mk-donate__custom-input">
            <span aria-hidden="true">₹</span>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={custom}
              onChange={(e) => onCustom(e.target.value)}
              placeholder={String(amount)}
              aria-label="Custom tip amount in rupees"
              autoComplete="off"
            />
          </span>
        </label>

        <div className="mk-donate__actions">
          <a className="mk-btn mk-btn--primary" href={upiHref}>
            <Smartphone aria-hidden="true" /> Pay {inr(amount)} in UPI
          </a>
          <button type="button" className="mk-btn mk-btn--ghost" onClick={copyUpi}>
            {toast ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
            {support.upiId}
          </button>
        </div>

        <p className="mk-donate__fine">
          <ShieldCheck aria-hidden="true" />
          Payments open directly in your UPI app. No card details, no account, and nothing on this site stores payment
          data.
        </p>
      </div>

      <div className="mk-donate__qr-col">
        <div className="mk-donate__qr">
          {qrState === 'loading' && <div className="mk-qr-skeleton" aria-hidden="true" />}
          {qrState === 'ready' && (
            <img src={qr} width={360} height={360} alt={`UPI QR code for ${inr(amount)} to ${support.payeeName}`} />
          )}
          {qrState === 'error' && (
            <div className="mk-donate__qr-error">
              <span>QR unavailable</span>
              <a href={upiHref}>
                Open UPI <ExternalLink aria-hidden="true" />
              </a>
            </div>
          )}
        </div>
        <div className="mk-donate__qr-caption">
          <strong>{inr(amount)}</strong> to {support.payeeName}
          <span>Scan with any UPI app</span>
        </div>
      </div>

      <div className={`mk-toast${toast ? ' is-visible' : ''}`} role="status" aria-live="polite">
        {toast}
      </div>
    </div>
  );
};
