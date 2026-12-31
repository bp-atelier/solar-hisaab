import { Search, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

interface WikiSearchBarProps {
  value: string;
  onChange: (next: string) => void;
}

export function WikiSearchBar({ value, onChange }: WikiSearchBarProps) {
  const { t } = useAppStore();

  return (
    <div className="relative">
      <Search
        className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2"
        style={{ color: 'var(--text-muted)' }}
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t.wiki.searchPlaceholder}
        className="min-h-[48px] w-full rounded-2xl border py-2.5 pr-12 pl-11 text-[14px] font-medium"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-primary)',
          boxShadow: 'var(--card-shadow)',
        }}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label={t.wiki.clearSearch}
          className="absolute top-1/2 right-1.5 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-xl"
          style={{ color: 'var(--text-muted)' }}
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
