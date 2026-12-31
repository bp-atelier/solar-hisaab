import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Heart,
  Share,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { TipModal } from './TipModal';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface AboutModalProps {
  open: boolean;
  onClose: () => void;
}

export function AboutModal({ open, onClose }: AboutModalProps) {
  const { t } = useAppStore();
  const [tipOpen, setTipOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showManualInstructions, setShowManualInstructions] = useState(false);

  const isIosSafari =
    typeof navigator !== 'undefined' &&
    /iPad|iPhone|iPod/.test(navigator.userAgent) &&
    !/CriOS|FxiOS|EdgiOS/.test(navigator.userAgent);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (window.navigator as any).standalone === true;
    setIsInstalled(standalone);

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setIsInstalled(true);
        setDeferredPrompt(null);
      }
    } else {
      setShowManualInstructions((v) => !v);
    }
  };

  if (!open) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-3 backdrop-blur-[2px] sm:items-center"
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-modal-title"
        onClick={onClose}
      >
        <div
          className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-3xl border p-5 sm:p-6"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            boxShadow: 'var(--card-shadow-hover)',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2
                id="about-modal-title"
                className="text-[20px] font-bold"
                style={{ color: 'var(--text-primary)' }}
              >
                {t.about.title}
              </h2>
              <p className="mt-1 text-[13px]" style={{ color: 'var(--text-secondary)' }}>
                {t.about.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.common.close}
              className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border"
              style={{
                backgroundColor: 'var(--bg-surface-muted)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* PWA Install Card */}
          <div
            className="mt-4 rounded-2xl border p-3.5"
            style={{
              backgroundColor: 'var(--pill-teal-bg)',
              borderColor: 'var(--accent-teal)',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Smartphone
                  className="h-5 w-5 shrink-0"
                  style={{ color: 'var(--pill-teal-text)' }}
                />
                <span
                  className="text-[13px] font-bold"
                  style={{ color: 'var(--pill-teal-text)' }}
                >
                  {t.about.installTitle}
                </span>
              </div>
            </div>

            {isInstalled ? (
              <div
                className="mt-2.5 flex items-center gap-2 rounded-xl px-3 py-2 text-[13px] font-bold"
                style={{
                  backgroundColor: 'var(--pill-emerald-bg)',
                  color: 'var(--pill-emerald-text)',
                }}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{t.about.installedBadge}</span>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleInstallClick}
                  className="mt-2.5 flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-[13px] font-bold transition-transform active:scale-[0.98]"
                  style={{ backgroundColor: 'var(--accent-teal)', color: '#FFFFFF' }}
                >
                  {isIosSafari && !deferredPrompt ? (
                    <Share className="h-4 w-4" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  <span>{t.about.installButton}</span>
                </button>
                <p
                  className="mt-1.5 text-[11px]"
                  style={{ color: 'var(--pill-teal-text)' }}
                >
                  {t.about.installHintAndroid}
                </p>

                {(showManualInstructions || (isIosSafari && !deferredPrompt)) && (
                  <div
                    className="mt-2.5 rounded-xl border p-2.5 text-[12px]"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {isIosSafari ? (
                      <>
                        <p className="font-bold" style={{ color: 'var(--text-primary)' }}>
                          {t.about.installIosTitle}
                        </p>
                        <ol className="mt-1 list-decimal space-y-1 pl-4">
                          {t.about.installIosSteps.map((step) => (
                            <li key={step}>{step}</li>
                          ))}
                        </ol>
                      </>
                    ) : (
                      <p>{t.about.installOtherHint}</p>
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          <div
            className="mt-4 rounded-2xl border p-3.5"
            style={{
              backgroundColor: 'var(--pill-emerald-bg)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="flex items-center gap-2">
              <ShieldCheck
                className="h-5 w-5 shrink-0"
                style={{ color: 'var(--pill-emerald-text)' }}
              />
              <h3
                className="text-[14px] font-bold"
                style={{ color: 'var(--pill-emerald-text)' }}
              >
                {t.about.privacyTitle}
              </h3>
            </div>
            <p
              className="mt-1.5 text-[13px] leading-relaxed"
              style={{ color: 'var(--pill-emerald-text)' }}
            >
              {t.about.privacyBody}
            </p>
          </div>

          <div className="mt-4">
            <h3
              className="text-[14px] font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              {t.about.howToTitle}
            </h3>
            <ol
              className="mt-2 list-decimal space-y-1.5 pl-4 text-[13px]"
              style={{ color: 'var(--text-secondary)' }}
            >
              {t.about.howToSteps.map((step) => (
                <li key={step} className="leading-snug">
                  {step}
                </li>
              ))}
            </ol>
          </div>

          {/* BP Atelier Website & Support buttons */}
          <div className="mt-4 grid grid-cols-2 gap-2">
            <a
              href="https://bp-atelier.github.io/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 text-[13px] font-bold transition-colors"
              style={{
                backgroundColor: 'var(--bg-surface-muted)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <ExternalLink className="h-4 w-4 shrink-0" />
              <span>{t.about.myWebsite}</span>
            </a>

            <button
              type="button"
              onClick={() => setTipOpen(true)}
              className="flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 text-[13px] font-bold transition-colors"
              style={{
                backgroundColor: 'var(--pill-amber-bg)',
                borderColor: 'var(--accent-amber)',
                color: 'var(--pill-amber-text)',
              }}
            >
              <Heart className="h-4 w-4 shrink-0" />
              <span>{t.about.sendTip}</span>
            </button>
          </div>

          <p
            className="mt-4 border-t pt-3 text-center text-[12px]"
            style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
          >
            {t.about.versionLabel}
          </p>
        </div>
      </div>

      <TipModal open={tipOpen} onClose={() => setTipOpen(false)} />
    </>
  );
}
