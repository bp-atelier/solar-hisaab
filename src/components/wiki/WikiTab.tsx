import { useMemo, useState } from 'react';
import rawWiki from '../../data/wikiTree.json';
import { getLocalized } from '../../i18n';
import { useAppStore } from '../../store/useAppStore';
import type { PillTone } from '../../types/app';
import type { WikiCategory, WikiNode } from '../../types/wiki';
import { PhotoCard } from '../ui/PhotoCard';
import type { FallbackKind } from '../ui/CardFallbacks';
import { WikiArticleDrawer } from './WikiArticleDrawer';
import { WikiSearchBar } from './WikiSearchBar';

const WIKI_NODES = rawWiki as unknown as WikiNode[];

const CATEGORY_MAP: Record<
  WikiCategory,
  { fallback: FallbackKind; tone: PillTone }
> = {
  panels: { fallback: 'panels', tone: 'amber' },
  inverters: { fallback: 'inverter', tone: 'indigo' },
  batteries: { fallback: 'battery', tone: 'emerald' },
  wiring: { fallback: 'wiring', tone: 'teal' },
  basics: { fallback: 'home', tone: 'teal' },
  subsidies: { fallback: 'shop', tone: 'indigo' },
  scams: { fallback: 'audit', tone: 'rose' },
};

const FILTER_OPTIONS: ('all' | WikiCategory)[] = [
  'all',
  'basics',
  'subsidies',
  'panels',
  'batteries',
  'inverters',
  'wiring',
  'scams',
];

export function WikiTab() {
  const { state, t } = useAppStore();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | WikiCategory>('all');
  const [selectedNode, setSelectedNode] = useState<WikiNode | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return WIKI_NODES.filter((node) => {
      if (category !== 'all' && node.category !== category) return false;
      if (!q) return true;
      const haystack = [
        node.title.en,
        node.title.hi,
        node.subtitle.en,
        node.subtitle.hi,
        node.depth1_eli5.analogy.en,
        node.depth1_eli5.analogy.hi,
        ...node.searchTags,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query, category]);

  return (
    <section className="space-y-4">
      <div className="px-0.5">
        <h2
          className="text-[22px] font-bold sm:text-[24px]"
          style={{ color: 'var(--text-primary)' }}
        >
          {t.wiki.heading}
        </h2>
        <p className="mt-1 text-[14px]" style={{ color: 'var(--text-secondary)' }}>
          {t.wiki.subheading}
        </p>
      </div>

      {/* Instant offline search */}
      <WikiSearchBar value={query} onChange={setQuery} />

      {/* Category filter pills */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {FILTER_OPTIONS.map((opt) => {
          const active = category === opt;
          const label = opt === 'all' ? t.wiki.allCategories : t.wiki.categories[opt];
          return (
            <button
              key={opt}
              type="button"
              onClick={() => setCategory(opt)}
              className="min-h-[40px] shrink-0 cursor-pointer rounded-full border px-4 text-[13px] font-bold transition-colors"
              style={{
                backgroundColor: active ? 'var(--pill-emerald-bg)' : 'var(--bg-surface)',
                borderColor: active ? 'var(--accent-emerald)' : 'var(--border-subtle)',
                color: active ? 'var(--pill-emerald-text)' : 'var(--text-secondary)',
              }}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* PhotoCard chapter list */}
      {filtered.length === 0 ? (
        <div
          className="rounded-2xl border border-dashed p-6 text-center text-[14px]"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-strong)',
            color: 'var(--text-muted)',
          }}
        >
          {t.wiki.noResults}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((node) => {
            const meta = CATEGORY_MAP[node.category];
            return (
              <PhotoCard
                key={node.id}
                title={getLocalized(node.title, state.language)}
                subtitle={getLocalized(node.subtitle, state.language)}
                badgeText={getLocalized(node.pillBadge, state.language)}
                badgeTone={meta.tone}
                thumbSrc={node.thumbWebp}
                backdropSrc={node.backdropWebp}
                fallbackKind={meta.fallback}
                onClick={() => setSelectedNode(node)}
              />
            );
          })}
        </div>
      )}

      <WikiArticleDrawer
        node={selectedNode}
        onClose={() => setSelectedNode(null)}
      />
    </section>
  );
}
