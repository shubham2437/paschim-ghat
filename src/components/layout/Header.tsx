'use client';

import { UtilityBar } from '@/components/layout/UtilityBar';
import { SearchBar } from '@/features/catalog/components/SearchBar';
import { useUiStore } from '@/components/ui/ui-store';
import { useCartStore } from '@/features/cart/store/cart-store';
import { useCatalogFilterStore } from '@/features/catalog/store/catalog-filter-store';
import { useCatalogData } from '@/features/catalog/hooks/useCatalogData';
import { BrandLogo } from '@/components/layout/BrandLogo';
import type { SiteSettings } from '@/types/site-content';

export function Header({ settings }: { settings: SiteSettings }) {
  const toggleMobileNav = useUiStore((s) => s.toggleMobileNav);
  const openCart = useUiStore((s) => s.openCart);
  const openWaModal = useUiStore((s) => s.openWaModal);
  const category = useCatalogFilterStore((s) => s.category);
  const setCategory = useCatalogFilterStore((s) => s.setCategory);
  const lines = useCartStore((s) => s.lines);
  const { data } = useCatalogData();

  const cartCount = Object.values(lines).reduce((n, l) => n + l.qty, 0);
  // Navigation mirrors the Sheet's categories — nothing is hardcoded.
  const nav = [{ k: 'all', n: 'All Products' }, ...(data?.categories ?? [])];

  return (
    <>
      <UtilityBar settings={settings} />
      <header className="site">
        <div className="wrap">
          <div className="hd">
            <button className="iconbtn burger" aria-label="Menu" onClick={toggleMobileNav}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M3 6h18M3 12h18M3 18h18" />
              </svg>
            </button>
            <a className="logo" href="#top">
              <BrandLogo
                alt={`${settings.brand_name} emblem`}
                src="/pachimghat_semicircle_emblem.svg"
                width={528}
                height={336}
                sizes="90px"
                boxStyle={{ width: 90, aspectRatio: '528 / 336' }}
              />
              <BrandLogo
                alt={`${settings.brand_name} logo`}
                src="/pachimghat_wordmark_header.svg"
                width={940}
                height={235}
              />
            </a>
            <SearchBar />
            <div className="hd-act">
              <button className="btn btn-primary btn-sm hd-wa" onClick={openWaModal}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.9L2 22l5.27-1.38A9.9 9.9 0 1 0 12.04 2zm0 1.8a8.1 8.1 0 1 1-4.3 15l-.3-.18-3.13.82.84-3.05-.2-.32A8.1 8.1 0 0 1 12.04 3.8zM8.6 7.5c-.2 0-.5.07-.75.35-.26.28-1 1-1 2.4s1.03 2.8 1.17 3c.15.2 2 3.2 4.9 4.35 2.4.95 2.9.76 3.4.7.52-.05 1.68-.69 1.92-1.35.23-.67.23-1.24.16-1.36-.07-.12-.26-.2-.55-.34s-1.68-.83-1.94-.92c-.26-.1-.45-.14-.64.14-.19.29-.73.92-.9 1.1-.16.2-.33.22-.62.07-.28-.14-1.2-.44-2.28-1.4-.85-.76-1.42-1.7-1.58-1.98-.17-.29-.02-.44.12-.58.13-.13.29-.34.43-.5.14-.17.19-.29.28-.48.1-.2.05-.36-.02-.5-.07-.15-.64-1.56-.88-2.13-.23-.55-.47-.48-.64-.49z"/>
                </svg>{' '}
                <span>Order on WhatsApp</span>
              </button>
              <button
                className="hd-basket"
                aria-label={`Basket, ${cartCount} item${cartCount === 1 ? '' : 's'}`}
                onClick={openCart}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M3 5h2.2l2.1 10.4a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 2-1.5L21 8H6" />
                  <circle cx="10" cy="20" r="1.4" />
                  <circle cx="18" cy="20" r="1.4" />
                </svg>
                <span className="hd-basket-l">Basket</span>
                <span className="hd-basket-n">{cartCount}</span>
              </button>
            </div>
          </div>
          <nav className="nav" aria-label="Categories">
            {nav.map((n) => (
              <a
                key={n.k}
                href="#shop"
                className={category === n.k ? 'on' : ''}
                onClick={() => setCategory(n.k)}
              >
                {n.n}
              </a>
            ))}
            <a href="#contact" className="nav-bulk">Bulk orders</a>
          </nav>
        </div>
      </header>
    </>
  );
}
