'use client';

import { ProductArt } from '@/features/catalog/components/ProductArt';
import { useCatalogFilterStore } from '@/features/catalog/store/catalog-filter-store';
import type { CategoryDef } from '@/types/product';

const CATEGORY_IMAGES: Record<string, string> = {
  spices: '/images/categories/spices.jpg',
  'spice powders': '/images/categories/spice-powders.jpg',
  coffee: '/images/categories/coffee.jpg',
  tea: '/images/categories/tea.jpg',
  'souring agents': '/images/categories/souring-agents.jpg',
  'dry fruits & nuts': '/images/categories/dry-fruits-nuts.jpg',
  oils: '/images/categories/oils.jpg',
};

function categoryImage(c: CategoryDef): string | undefined {
  const norm = (v: string) => v.toLowerCase().replace(/\s+/g, ' ').trim();
  return CATEGORY_IMAGES[norm(c.n)] ?? CATEGORY_IMAGES[norm(c.k).replace(/[-_]/g, ' ')];
}

export function CategoryTiles({ categories }: { categories: CategoryDef[] }) {
  const setCategory = useCatalogFilterStore((s) => s.setCategory);

  return (
    <div className="cats">
      {categories.map((c, i) => (
        <a key={c.k} className="cat" href="#shop" onClick={() => setCategory(c.k)}>
          <div className="art">
            <ProductArt kind={c.art} seed={i * 23 + 5} w={300} h={200} alt={c.n} image={categoryImage(c)} />
          </div>
          <b>{c.n}</b>
          <span>
            {c.count} {c.count === 1 ? 'product' : 'products'}
          </span>
        </a>
      ))}
    </div>
  );
}
