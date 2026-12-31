import { useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, Home, Lightbulb, X } from 'lucide-react';
import { getLocalized } from '../../i18n';
import { useAppStore } from '../../store/useAppStore';
import type { WikiNode } from '../../types/wiki';
import { PillBadge } from '../ui/PillBadge';
import { ReadAloudButton } from '../ui/ReadAloudButton';

interface WikiArticleDrawerProps {
  node: WikiNode | null;
  onClose: () => void;
}

export function WikiArticleDrawer({ node, onClose }: WikiArticleDrawerProps) {
  const { state, t, dispatch } = useAppStore();
  const [openDepth2, setOpenDepth2] = useState(true);
  const [openDepth3, setOpenDepth3] = useState(false);

  if (!node) return null;

  const lang = state.language;
  const depth1Speech = `${getLocalized(node.title, lang)}. ${getLocalized(
    node.depth1_eli5.analogy,
    lang,
  )} ${getLocalized(node.depth1_eli5.visualRuleOfThumb, lang)}`;

  const handleOpenDiagramPreset = () => {
    if (!node.depth3_deepDive.relatedDiagramPreset) return;
    dispatch({
      type: 'APPLY_DIAGRAM_AND_OPEN',
      patch: node.depth3_deepDive.relatedDiagramPreset,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-2 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wiki-drawer-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[calc(100dvh-20px)] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          boxShadow: 'var(--card-shadow-hover)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-start justify-between gap-3 border-b p-4 sm:p-5"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="min-w-0">
            <PillBadge tone="teal">{getLocalized(node.pillBadge, lang)}</PillBadge>
            <h2
              id="wiki-drawer-title"
              className="mt-1.5 text-[20px] leading-snug font-bold sm:text-[22px]"
              style={{ color: 'var(--text-primary)' }}
            >
              {getLocalized(node.title, lang)}
            </h2>
            <p className="mt-0.5 text-[13px]" style={{ color: 'var(--text-secondary)' }}>
              {getLocalized(node.subtitle, lang)}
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

        {/* Scrollable 3-layer body */}
        <div className="space-y-3 overflow-y-auto p-4 sm:p-5">
          {/* DEPTH 1: Always visible ELI5 */}
          <div
            className="rounded-2xl border p-4"
            style={{
              backgroundColor: 'var(--pill-emerald-bg)',
              borderColor: 'var(--accent-emerald)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className="inline-flex items-center gap-1.5 text-[13px] font-bold"
                style={{ color: 'var(--pill-emerald-text)' }}
              >
                <Lightbulb className="h-4 w-4" />
                {t.wiki.depth1Title}
              </span>
              <ReadAloudButton text={depth1Speech} />
            </div>

            <p
              className="mt-2.5 text-[14px] leading-relaxed"
              style={{ color: 'var(--pill-emerald-text)' }}
            >
              {getLocalized(node.depth1_eli5.analogy, lang)}
            </p>

            <div
              className="mt-3 rounded-xl px-3 py-2 text-[13px] font-semibold"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--bg-surface) 75%, transparent)',
                color: 'var(--text-primary)',
              }}
            >
              <span className="font-bold">{t.wiki.depth1RuleLabel}: </span>
              {getLocalized(node.depth1_eli5.visualRuleOfThumb, lang)}
            </div>
          </div>

          {/* DEPTH 2: Practical Buying Guide */}
          <div
            className="overflow-hidden rounded-2xl border"
            style={{
              backgroundColor: 'var(--bg-surface-muted)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <button
              type="button"
              onClick={() => setOpenDepth2((v) => !v)}
              className="flex min-h-[50px] w-full cursor-pointer items-center justify-between px-4 text-left"
            >
              <span className="text-[14px] font-bold" style={{ color: 'var(--text-primary)' }}>
                {t.wiki.depth2Title}
              </span>
              {openDepth2 ? (
                <ChevronUp className="h-4 w-4" style={{ color: 'var(--text-muted)' }} />
              ) : (
                <ChevronDown className="h-4 w-4" style={{ color: 'var(--text-muted)' }} />
              )}
            </button>

            {openDepth2 && (
              <div
                className="space-y-3 border-t p-4"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                {node.depth2_practical.comparisonTable && (
                  <>
                    {/* Mobile-friendly stacked cards (no horizontal clipping on narrow screens) */}
                    <div className="space-y-2 sm:hidden">
                      {node.depth2_practical.comparisonTable.rows.map((row, ri) => {
                        const headers = node.depth2_practical.comparisonTable!.headers;
                        const label = row[0] ? getLocalized(row[0], lang) : '';
                        const cols = row.slice(1);
                        return (
                          <div
                            key={ri}
                            className="rounded-xl border p-3"
                            style={{
                              borderColor: 'var(--border-subtle)',
                              backgroundColor: 'var(--bg-surface)',
                            }}
                          >
                            <div
                              className="text-[11px] font-bold tracking-wide uppercase"
                              style={{ color: 'var(--text-muted)' }}
                            >
                              {label}
                            </div>
                            <div className="mt-2 grid grid-cols-1 gap-2">
                              {cols.map((cell, ci) => (
                                <div
                                  key={ci}
                                  className="rounded-lg px-2.5 py-1.5"
                                  style={{ backgroundColor: 'var(--bg-surface-muted)' }}
                                >
                                  <div
                                    className="text-[11px] font-bold"
                                    style={{ color: 'var(--accent-teal)' }}
                                  >
                                    {headers[ci + 1] ? getLocalized(headers[ci + 1], lang) : ''}
                                  </div>
                                  <div
                                    className="mt-0.5 text-[12px] leading-snug"
                                    style={{ color: 'var(--text-primary)' }}
                                  >
                                    {getLocalized(cell, lang)}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Desktop/tablet table */}
                    <div
                      className="hidden overflow-x-auto rounded-xl border sm:block"
                      style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
                    >
                      <table className="w-full border-collapse text-left text-[12px]">
                        <thead>
                          <tr style={{ backgroundColor: 'var(--bg-surface-muted)', color: 'var(--text-muted)' }}>
                            {node.depth2_practical.comparisonTable.headers.map((h, i) => (
                              <th key={i} className="px-3 py-2 font-bold">
                                {getLocalized(h, lang)}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {node.depth2_practical.comparisonTable.rows.map((row, ri) => (
                            <tr
                              key={ri}
                              className="border-t"
                              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                            >
                              {row.map((cell, ci) => (
                                <td key={ci} className="px-3 py-2 leading-snug">
                                  {getLocalized(cell, lang)}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}

                <div>
                  <h4 className="text-[12px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                    {t.wiki.depth2AdviceLabel}
                  </h4>
                  <ul className="mt-1.5 list-disc space-y-1.5 pl-4 text-[13px]" style={{ color: 'var(--text-secondary)' }}>
                    {node.depth2_practical.buyingAdvice.map((tip, i) => (
                      <li key={i} className="leading-snug">
                        {getLocalized(tip, lang)}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* DEPTH 3: Deep Dive & Vendor Traps */}
          <div
            className="overflow-hidden rounded-2xl border"
            style={{
              backgroundColor: 'var(--bg-surface-muted)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <button
              type="button"
              onClick={() => setOpenDepth3((v) => !v)}
              className="flex min-h-[50px] w-full cursor-pointer items-center justify-between px-4 text-left"
            >
              <span className="text-[14px] font-bold" style={{ color: 'var(--text-primary)' }}>
                {t.wiki.depth3Title}
              </span>
              {openDepth3 ? (
                <ChevronUp className="h-4 w-4" style={{ color: 'var(--text-muted)' }} />
              ) : (
                <ChevronDown className="h-4 w-4" style={{ color: 'var(--text-muted)' }} />
              )}
            </button>

            {openDepth3 && (
              <div
                className="space-y-3 border-t p-4"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <p className="text-[13px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {getLocalized(node.depth3_deepDive.technicalExplanation, lang)}
                </p>

                <div
                  className="rounded-xl border p-3"
                  style={{
                    backgroundColor: 'var(--pill-rose-bg)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--pill-rose-text)',
                  }}
                >
                  <p className="flex items-center gap-1.5 text-[12px] font-bold">
                    <AlertTriangle className="h-4 w-4" />
                    {t.wiki.depth3TrapsLabel}
                  </p>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[12px]">
                    {node.depth3_deepDive.vendorTraps.map((trap, i) => (
                      <li key={i} className="leading-snug">
                        {getLocalized(trap, lang)}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* Deep-link to Tab 2 Layout & Flow */}
          {node.depth3_deepDive.relatedDiagramPreset && (
            <button
              type="button"
              onClick={handleOpenDiagramPreset}
              className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl px-4 text-[14px] font-bold transition-transform active:scale-[0.99]"
              style={{ backgroundColor: 'var(--accent-teal)', color: '#FFFFFF' }}
            >
              <Home className="h-4 w-4" />
              <span>{t.wiki.tryOnDiagram}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
