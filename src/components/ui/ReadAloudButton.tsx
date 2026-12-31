import { useEffect, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { isSpeechSupported, speakText, stopSpeaking } from '../../utils/speech';

interface ReadAloudButtonProps {
  text: string;
  className?: string;
}

export function ReadAloudButton({ text, className = '' }: ReadAloudButtonProps) {
  const { state, t } = useAppStore();
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      if (speaking) stopSpeaking();
    };
  }, [speaking]);

  useEffect(() => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.language, text]);

  if (!isSpeechSupported()) return null;

  const handleToggle = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    speakText(text, state.language, () => setSpeaking(false));
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={speaking ? t.common.stopAloud : t.common.readAloud}
      className={`inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border px-3 text-[13px] font-semibold transition-colors ${className}`}
      style={{
        backgroundColor: speaking ? 'var(--pill-amber-bg)' : 'var(--bg-surface-muted)',
        borderColor: 'var(--border-subtle)',
        color: speaking ? 'var(--pill-amber-text)' : 'var(--text-primary)',
      }}
    >
      {speaking ? (
        <Square className="h-4 w-4 fill-current" />
      ) : (
        <Volume2 className="h-4 w-4" />
      )}
      <span>{speaking ? t.common.stopAloud : t.common.readAloud}</span>
    </button>
  );
}
