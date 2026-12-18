'use client';

import { useUiStore } from '@/components/ui/ui-store';
import type { SiteSettings } from '@/types/site-content';

export function UtilityBar({ settings }: { settings: SiteSettings }) {
  const openWaModal = useUiStore((s) => s.openWaModal);
  const phoneHref = settings.phone ? `tel:${settings.phone.replace(/[^0-9+]/g, '')}` : null;
  return (
    <div className="util">
      <div className="wrap util-in">
        <span className="util-msg">Wholesale &amp; bulk supply · Koottanad, Palakkad, Kerala</span>
        <div className="legal-marquee" aria-label="Licence details">
          <div className="legal-track">
            {[0, 1].map((i) => (
              <span key={i} aria-hidden={i === 1 || undefined}>
                <span>FSSAI Lic. {settings.fssai || '—'}</span>
                <span>Licence {settings.licence || '—'}</span>
                <span>GSTIN {settings.gstin || '—'}</span>
              </span>
            ))}
          </div>
        </div>
        <span className="rt">
          <a href="/api/price-list" className="hide-m">⬇ Price list</a>
          {phoneHref && <a href={phoneHref}>☎ {settings.phone}</a>}
          {settings.email && <a href={`mailto:${settings.email}`} className="hide-m">✉ {settings.email}</a>}
          <button type="button" className="wa" onClick={openWaModal}>WhatsApp order</button>
        </span>
      </div>
    </div>
  );
}
