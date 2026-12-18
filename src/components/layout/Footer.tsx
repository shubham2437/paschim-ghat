'use client';

import { BrandLogo } from '@/components/layout/BrandLogo';
import { useUiStore } from '@/components/ui/ui-store';
import { useCatalogData } from '@/features/catalog/hooks/useCatalogData';
import { useCatalogFilterStore } from '@/features/catalog/store/catalog-filter-store';
import type { SiteSettings } from '@/types/site-content';

export function Footer({ settings }: { settings: SiteSettings }) {
  const openWaModal = useUiStore((s) => s.openWaModal);
  const setCategory = useCatalogFilterStore((s) => s.setCategory);
  const { data } = useCatalogData();

  const telHref = settings.phone ? `tel:${settings.phone.replace(/[^0-9+]/g, '')}` : null;
  const waDigits = (settings.whatsapp || settings.phone || '').replace(/[^0-9]/g, '');

  return (
    <footer>
      <div className="jaali" />
      <div className="wrap">
        <div className="f-grid">
          {/* Brand + company summary */}
          <div className="f-brand">
            <div className="logo" style={{ marginBottom: 14 }}>
              <BrandLogo alt={`${settings.brand_name} logo`} src="/pachimghat_wordmark_tagline.svg" width={940} height={235} />
            </div>
            <p className="f-desc">
              Dry fruits, spices, coffee, tea and oils sourced from the Western Ghats. Retail and bulk orders welcome.
            </p>
          </div>

          {/* Shop */}
          <div>
            <h5>Shop</h5>
            <a href="#shop" onClick={() => setCategory('all')}>All Products</a>
            {data?.categories.map((c) => (
              <a key={c.k} href="#shop" onClick={() => setCategory(c.k)}>{c.n}</a>
            ))}
          </div>

          {/* Business & help */}
          <div>
            <h5>Business &amp; help</h5>
            <a href="/api/price-list">Download price list</a>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                openWaModal();
              }}
            >
              Order on WhatsApp
            </a>
            <a href="#shop" onClick={() => setCategory('all')}>Bulk orders</a>
          </div>

          {/* Contact */}
          <div className="f-contact">
            <h5>Contact</h5>
            {settings.address && <p>{settings.address}</p>}
            {settings.phone && telHref && (
              <a href={telHref}>
                <span className="f-k">Phone</span> {settings.phone}
              </a>
            )}
            {settings.email && (
              <a href={`mailto:${settings.email}`}>
                <span className="f-k">Email</span> {settings.email}
              </a>
            )}
            {waDigits && (
              <a href={`https://wa.me/${waDigits}`} target="_blank" rel="noopener noreferrer">
                <span className="f-k">WhatsApp</span> {settings.whatsapp || settings.phone}
              </a>
            )}
          </div>
        </div>

        <div className="f-bot">
          <span>© {new Date().getFullYear()} {settings.brand_name}. {settings.rights_text}</span>
          <span className="f-legal">
            FSSAI Lic. {settings.fssai || '—'}
            <span className="f-sep">|</span>
            Licence {settings.licence || '—'}
            <span className="f-sep">|</span>
            GSTIN {settings.gstin || '—'}
          </span>
        </div>
      </div>
    </footer>
  );
}
