import { getPublicSiteConfig } from '@/data/site-content.server';
import { getCatalogSnapshot } from '@/data/catalog.server';
import { StoreApp } from '@/features/home/StoreApp';
import { BRAND_ALIASES, getSiteUrl, jsonLd, seoKeywords } from '@/lib/seo';
import { SeoContent, SEO_FAQ } from '@/features/home/components/SeoContent';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [initialSiteConfig, { products, categories }] = await Promise.all([getPublicSiteConfig(), getCatalogSnapshot()]);
  const { settings } = initialSiteConfig;
  const site = getSiteUrl();

  const structured = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${site}/#website`,
        url: `${site}/`,
        name: 'Paschim Ghat',
        alternateName: BRAND_ALIASES,
        inLanguage: 'en-IN',
      },
      {
        '@type': 'FAQPage',
        mainEntity: SEO_FAQ.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
      {
        '@type': 'Store',
        '@id': `${site}/#store`,
        name: settings.brand_name,
        alternateName: BRAND_ALIASES,
        description: `Paschim Ghat (${settings.brand_name}) sells dry fruits, nuts, Kerala spices, tea, coffee and oils online from Koottanad, Palakkad.`,
        url: `${site}/`,
        logo: `${site}/logo.png`,
        image: `${site}/logo.png`,
        ...(settings.phone && { telephone: settings.phone }),
        ...(settings.email && { email: settings.email }),
        ...(settings.address && { address: { '@type': 'PostalAddress', streetAddress: settings.address, addressCountry: 'IN' } }),
        priceRange: '₹',
        keywords: seoKeywords(products.map((p) => p.name)).join(', '),
        knowsAbout: seoKeywords().slice(0, 40),
      },
      {
        '@type': 'ItemList',
        name: `${settings.brand_name} products`,
        itemListElement: products.slice(0, 100).map((p, i) => {
          const prices = p.vars.map((v) => v.p).filter((n) => n > 0);
          return {
            '@type': 'ListItem',
            position: i + 1,
            item: {
              '@type': 'Product',
              name: p.name,
              ...(p.desc && { description: p.desc }),
              category: p.catName,
              image: p.image ? new URL(p.image, site).toString() : `${site}/art?kind=${p.art}&seed=${p.seed}&w=520&h=400`,
              brand: { '@type': 'Brand', name: settings.brand_name },
              ...(prices.length && {
                offers: {
                  '@type': 'AggregateOffer',
                  priceCurrency: 'INR',
                  lowPrice: Math.min(...prices),
                  highPrice: Math.max(...prices),
                  offerCount: prices.length,
                  availability: p.stock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
                },
              }),
            },
          };
        }),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structured) }} />
      <StoreApp initialSiteConfig={initialSiteConfig} />
      <SeoContent brand={settings.brand_name} categories={categories} products={products} />
    </>
  );
}
