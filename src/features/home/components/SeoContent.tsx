import type { CategoryDef, Product } from '@/types/product';

export const SEO_FAQ = [
  {
    q: 'What is Paschim Ghat (Pachimghat)?',
    a: 'Paschim Ghat, also written Paschimghat or Pachimghat, is an online store in Koottanad, Palakkad, Kerala selling dry fruits, nuts, whole spices, spice powders, tea, coffee and coconut oil sourced from the Western Ghats.',
  },
  {
    q: 'Which dry fruits and nuts can I buy from Paschim Ghat?',
    a: 'Almonds, cashews, pistachios, raisins, dates and more, in retail pack sizes and in bulk. See the full list with prices on this page.',
  },
  {
    q: 'How do I order from Paschim Ghat?',
    a: 'Pick your pack size, add items to the basket and send the order on WhatsApp. We confirm price, delivery and payment with you there.',
  },
  {
    q: 'Do you accept bulk and wholesale orders?',
    a: 'Yes. Retail and bulk orders are both welcome. You can also download the price list from the footer.',
  },
];

interface Props {
  brand: string;
  categories: CategoryDef[];
  products: Product[];
}

/** Server-rendered, crawlable text so search engines see real content
 * (the catalogue itself loads client-side). */
export function SeoContent({ brand, categories, products }: Props) {
  return (
    <section id="about-paschim-ghat" aria-labelledby="about-pg" style={{ padding: '48px 0', background: 'var(--cream-2)' }}>
      <div className="wrap" style={{ maxWidth: 900 }}>
        <h2 id="about-pg" style={{ marginBottom: 14 }}>
          Paschim Ghat dry fruits, nuts &amp; Kerala spices online
        </h2>
        <p>
          Paschim Ghat ({brand}) is a Kerala store at Koottanad, Palakkad selling premium dry fruits, nuts, whole spices,
          tea, coffee and pure coconut oil from the Western Ghats. Shop almonds, cashews, pistachios, raisins and dates,
          or Kerala cardamom and black pepper, in retail packs or bulk, and order directly on WhatsApp.
        </p>
        {categories.length > 0 && (
          <>
            <h3 style={{ margin: '24px 0 8px' }}>Shop by category</h3>
            <ul>
              {categories.map((c) => (
                <li key={c.k}>{c.n}</li>
              ))}
            </ul>
          </>
        )}
        {products.length > 0 && (
          <>
            <h3 style={{ margin: '24px 0 8px' }}>Products at Paschim Ghat</h3>
            <p>{products.slice(0, 80).map((p) => p.name).join(', ')}.</p>
          </>
        )}
        <h3 style={{ margin: '24px 0 8px' }}>Frequently asked questions</h3>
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
