'use client';

import { Fragment } from 'react';
import { useSiteConfig } from '@/features/catalog/hooks/useSiteConfig';
import { useCatalogData } from '@/features/catalog/hooks/useCatalogData';
import { useUiStore } from '@/components/ui/ui-store';

/** Renders `*word*` segments as gold italic <em>, everything else as plain text. */
function withEmphasis(text: string) {
  const parts = text.split(/\*(.+?)\*/g);
  return parts.map((part, i) =>
    i % 2 === 1 ? <em key={i}>{part}</em> : <Fragment key={i}>{part}</Fragment>
  );
}

function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

export function Hero() {
  const { data: site } = useSiteConfig();
  const { data: catalog } = useCatalogData();
  const openWaModal = useUiStore((s) => s.openWaModal);
  const s = site?.settings;

  const categories = catalog?.categories ?? [];
  // If the Settings tab gives no lead text, describe what the Sheet actually lists.
  const lead =
    s?.hero_lead ||
    (categories.length
      ? `${joinNames(categories.map((c) => c.n))} — pick your pack size and order on WhatsApp.`
      : 'Pick your pack size and order on WhatsApp.');

  return (
    <div className="hero" id="top">
      <div className="jaali" />
      <div className="wrap hero-in">
        <div>
          <h1>
            {withEmphasis(s?.hero_line1 ?? '')}
            <br />
            {withEmphasis(s?.hero_line2 ?? '')}
          </h1>
          <p className="lead">{lead}</p>
          <div className="hero-cta">
            <a className="btn btn-gold" href="#shop">
              Shop {catalog ? `all ${catalog.catalogSize} products` : 'now'} →
            </a>
            <button
              className="btn btn-ghost-light"
              onClick={openWaModal}
            >
              ✆ Order on WhatsApp
            </button>
          </div>
          {catalog && catalog.catalogSize > 0 && (
            <div className="hero-stats">
              <div><b>{catalog.catalogSize}</b><span>PRODUCTS</span></div>
              <div><b>{categories.length}</b><span>CATEGORIES</span></div>
            </div>
          )}
        </div>
        <div className="hero-art" aria-hidden="true">
          {s?.hero_badge && <span className="hero-badge">{s.hero_badge}</span>}
        </div>
      </div>
    </div>
  );
}
