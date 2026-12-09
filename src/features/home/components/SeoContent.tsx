import type { CategoryDef, Product } from '@/types/product';

export const SEO_FAQ = [
  {
    q: 'What is Pachimghat (Paschim Ghat)?',
    a: 'Pachimghat, also spelled Paschim Ghat or Paschimghat, is a Kerala store in Koottanad, Palakkad. It sells dry fruits, nuts, whole spices, spice powders, tea, coffee and coconut oil sourced from the Western Ghats.',
  },
  {
    q: 'How do I order?',
    a: 'Choose a pack size, add items to your basket and send the order on WhatsApp. Price, delivery and payment are confirmed with you there.',
  },
  {
    q: 'Do you take bulk orders?',
    a: 'Yes. Retail and bulk orders are both welcome, and the price list can be downloaded from the footer.',
  },
  {
    q: 'What can I find if I am not sure what to buy?',
    a: 'Use the search box and describe what you need, such as a gift, a snack, something for biryani or a cold. The search understands meaning, not just exact product names.',
  },
];

/** Server-rendered, crawlable description of what the store is and sells,
 * organised by category so search engines can relate products to topics. */
export function SeoContent({
  brand,
  categories,
  products,
}: {
  brand: string;
  categories: CategoryDef[];
  products: Product[];
}) {
  const byCategory = categories
    .map((c) => ({ c, items: products.filter((p) => p.cat === c.k) }))
    .filter((g) => g.items.length);

  return (
    <section id="about" aria-labelledby="about-h" style={{ padding: '48px 0', background: 'var(--cream-2)' }}>
      <div className="wrap" style={{ maxWidth: 900 }}>
        <h2 id="about-h" style={{ marginBottom: 14 }}>
          About {brand}: dry fruits, nuts and spices from Kerala
        </h2>
        <p>
          {brand}, also written Paschim Ghat, is a store in Koottanad, Palakkad in the Western Ghats region of Kerala. We
          supply everyday pantry staples: dry fruits and nuts for snacking and festive gifting, whole spices and spice
          powders for the kitchen, tea and coffee, and pure coconut oil. Order in retail packs or in bulk, directly on
          WhatsApp.
        </p>
        {byCategory.map(({ c, items }) => (
          <div key={c.k}>
            <h3 style={{ margin: '22px 0 6px' }}>{c.n}</h3>
            <p>
              {c.n} at {brand}: {items.slice(0, 40).map((p) => (p.alt ? `${p.name} (${p.alt})` : p.name)).join(', ')}.
            </p>
          </div>
        ))}
        <h3 style={{ margin: '24px 0 8px' }}>Questions</h3>
        {SEO_FAQ.map((f) => (
          <details key={f.q} style={{ marginBottom: 8 }}>
            <summary style={{ cursor: 'pointer', fontWeight: 600 }}>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
