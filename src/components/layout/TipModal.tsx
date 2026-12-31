import { useState } from 'react';
import { Check, Coffee, Copy, Smartphone, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

const PAYEE_NAME = 'Bishal Poonia';
const UPI_ID = '7742059898@PTYES';
const PAYMENT_NOTE = 'Tip for Solar Hisaab';
const BUY_COFFEE_URL = 'https://buymeacoffee.com/beeshoepew';
const UPI_DEEP_LINK = `upi://pay?pa=7742059898%40PTYES&pn=Bishal%20Poonia&tn=${encodeURIComponent(PAYMENT_NOTE)}&cu=INR`;

interface TipModalProps {
  open: boolean;
  onClose: () => void;
}

export function TipModal({ open, onClose }: TipModalProps) {
  const { t } = useAppStore();
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const qrSrc = `${import.meta.env.BASE_URL}upi-qr.png`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(UPI_ID);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = UPI_ID;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-3 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tip-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-3xl border p-4 sm:p-5"
        style={{
          maxHeight: 'calc(100dvh - 24px)',
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          boxShadow: 'var(--card-shadow-hover)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div>
            <p
              className="text-[11px] font-bold tracking-wider uppercase"
              style={{ color: 'var(--accent-amber)' }}
            >
              {t.support.kicker}
            </p>
            <h2
              id="tip-modal-title"
              className="text-[20px] leading-tight font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              {t.support.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border"
            style={{
              backgroundColor: 'var(--bg-surface-muted)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p
          className="mt-1.5 text-[12px] leading-snug"
          style={{ color: 'var(--text-secondary)' }}
        >
          {t.support.intro}
        </p>

        {/* Centered QR card */}
        <div
          className="mt-3 flex flex-col items-center rounded-2xl border p-3"
          style={{
            backgroundColor: '#FFFFFF',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <img
            src={qrSrc}
            alt="BP Atelier UPI QR Code"
            className="rounded-lg object-contain"
            style={{ width: 'clamp(128px, 22vh, 164px)', height: 'clamp(128px, 22vh, 164px)' }}
          />
          <span className="mt-1.5 text-[11px] font-semibold text-slate-600">
            {t.support.supportedApps}
          </span>
        </div>

        {/* 3-row payment details */}
        <div
          className="mt-3 divide-y rounded-2xl border text-[12px]"
          style={{
            backgroundColor: 'var(--bg-surface-muted)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center justify-between gap-2 px-3 py-2" style={{ borderColor: 'var(--border-subtle)' }}>
            <span style={{ color: 'var(--text-muted)' }}>{t.support.payeeLabel}</span>
            <span className="font-bold" style={{ color: 'var(--text-primary)' }}>
              {PAYEE_NAME}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 px-3 py-1.5" style={{ borderColor: 'var(--border-subtle)' }}>
            <span style={{ color: 'var(--text-muted)' }}>{t.support.upiLabel}</span>
            <div className="flex items-center gap-1.5">
              <code
                className="font-mono text-[12px] font-bold"
                style={{ color: 'var(--text-primary)' }}
              >
                {UPI_ID}
              </code>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-lg border px-2 text-[11px] font-bold"
                style={{
                  backgroundColor: copied ? 'var(--pill-emerald-bg)' : 'var(--bg-surface)',
                  borderColor: copied ? 'var(--accent-emerald)' : 'var(--border-subtle)',
                  color: copied ? 'var(--pill-emerald-text)' : 'var(--text-primary)',
                }}
              >
                {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                <span>{copied ? t.common.copied : t.common.copy}</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 px-3 py-2" style={{ borderColor: 'var(--border-subtle)' }}>
            <span style={{ color: 'var(--text-muted)' }}>{t.support.noteLabel}</span>
            <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
              {t.support.noteValue}
            </span>
          </div>
        </div>

        {/* Action buttons: 2-column grid > 420px */}
        <div className="mt-3 grid grid-cols-1 gap-2 min-[421px]:grid-cols-2">
          <a
            href={UPI_DEEP_LINK}
            className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-3 text-[12px] font-bold"
            style={{ backgroundColor: 'var(--accent-emerald)', color: '#FFFFFF' }}
          >
            <Smartphone className="h-4 w-4 shrink-0" />
            <span>{t.support.openUpi}</span>
          </a>
          <a
            href={BUY_COFFEE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border px-3 text-[12px] font-bold"
            style={{
              backgroundColor: 'var(--pill-amber-bg)',
              borderColor: 'var(--accent-amber)',
              color: 'var(--pill-amber-text)',
            }}
          >
            <Coffee className="h-4 w-4 shrink-0" />
            <span>{t.support.buyCoffee}</span>
          </a>
        </div>

        <p
          className="mt-2.5 text-center text-[11px]"
          style={{ color: 'var(--text-muted)' }}
        >
          {copied ? t.support.copiedToast : t.support.closing}
        </p>
      </div>
    </div>
  );
}
