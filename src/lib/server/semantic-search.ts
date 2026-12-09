import 'server-only';
import type { Product } from '@/types/product';

/**
 * Meaning-based product search.
 *
 * Primary path: Cloudflare Workers AI (binding `AI`) with the multilingual
 * BGE-M3 embedding model, so "kaju", "something sweet for tea" or "immunity"
 * find the right products without sharing a single word with them. Product
 * vectors are cached per catalogue text; only the short query is embedded per
 * search.
 *
 * Fallback (no AI binding, e.g. local dev, or the AI call fails): query
 * expansion with a small concept map, scored by overlap. Callers get `mode`
 * so they know which one answered.
 */

const MODEL = '@cf/baai/bge-m3';
const BATCH = 50;
const MAX_RESULTS = 24;
/** Absolute cosine floor, and how far below the best hit a result may fall. */
const MIN_SCORE = 0.32;
const BAND = 0.12;

type AiBinding = { run: (model: string, input: { text: string[] }) => Promise<{ data?: number[][] }> };

interface Cache {
  products: Map<string, { text: string; vec: Float32Array }>;
  queries: Map<string, Float32Array>;
}
const g = globalThis as unknown as { __semanticCache?: Cache };
const cache: Cache = (g.__semanticCache ??= { products: new Map(), queries: new Map() });

async function getAi(): Promise<AiBinding | null> {
  try {
    const { getCloudflareContext } = await import('@opennextjs/cloudflare');
    const ai = (getCloudflareContext().env as unknown as { AI?: AiBinding }).AI;
    return ai ?? null;
  } catch {
    return null;
  }
}

function productText(p: Product): string {
  return [p.name, p.alt, p.catName, p.desc].filter(Boolean).join('. ');
}

function normalise(v: number[]): Float32Array {
  const out = new Float32Array(v.length);
  let n = 0;
  for (const x of v) n += x * x;
  n = Math.sqrt(n) || 1;
  for (let i = 0; i < v.length; i++) out[i] = (v[i] as number) / n;
  return out;
}

async function embed(ai: AiBinding, texts: string[]): Promise<Float32Array[]> {
  const res = await ai.run(MODEL, { text: texts });
  if (!res.data || res.data.length !== texts.length) throw new Error('Bad embedding response');
  return res.data.map(normalise);
}

async function semanticRank(ai: AiBinding, query: string, products: Product[]): Promise<string[]> {
  const stale = products.filter((p) => cache.products.get(p.id)?.text !== productText(p));
  for (let i = 0; i < stale.length; i += BATCH) {
    const chunk = stale.slice(i, i + BATCH);
    const vecs = await embed(ai, chunk.map(productText));
    chunk.forEach((p, j) => cache.products.set(p.id, { text: productText(p), vec: vecs[j] as Float32Array }));
  }

  let q = cache.queries.get(query);
  if (!q) {
    q = (await embed(ai, [query]))[0] as Float32Array;
    if (cache.queries.size > 500) cache.queries.clear();
    cache.queries.set(query, q);
  }

  const scored = products
    .map((p) => {
      const v = cache.products.get(p.id)?.vec;
      let s = 0;
      if (v) for (let i = 0; i < v.length; i++) s += (v[i] as number) * (q as Float32Array)[i]!;
      return { id: p.id, s };
    })
    .sort((a, b) => b.s - a.s);

  const best = scored[0]?.s ?? 0;
  return scored
    .filter((x) => x.s >= MIN_SCORE && x.s >= best - BAND)
    .slice(0, MAX_RESULTS)
    .map((x) => x.id);
}

/* ---------------- fallback: concept expansion ---------------- */

const CONCEPTS: Array<[string[], string[]]> = [
  [['kaju', 'kaaju', 'cashew'], ['cashew', 'cashews']],
  [['badam', 'almond'], ['almond', 'almonds']],
  [['pista', 'pistachio'], ['pistachio', 'pistachios']],
  [['kishmish', 'raisin', 'currant'], ['raisin', 'raisins', 'currant']],
  [['khajur', 'dates', 'date'], ['dates', 'date']],
  [['elaichi', 'elachi', 'ellachi', 'cardamom'], ['cardamom', 'elachi', 'ellachi']],
  [['laung', 'lavang', 'clove', 'cloves'], ['clove', 'cloves', 'grampoo']],
  [['kali mirch', 'kurumulaku', 'pepper'], ['pepper']],
  [['dalchini', 'cinnamon'], ['cinnamon', 'patta']],
  [['haldi', 'turmeric'], ['turmeric']],
  [['jaiphal', 'nutmeg'], ['nutmeg', 'jathika']],
  [['chai', 'tea'], ['tea']],
  [['coffee', 'kaapi', 'filter coffee'], ['coffee']],
  [['nariyal tel', 'coconut oil', 'oil'], ['oil', 'coconut']],
  [['sweet', 'dessert', 'payasam', 'kheer', 'mithai'], ['cardamom', 'cashew', 'raisin', 'dates', 'almond']],
  [['snack', 'munch', 'healthy snack', 'trail mix'], ['cashew', 'almond', 'pistachio', 'dates', 'raisin']],
  [['gift', 'festival', 'diwali', 'hamper'], ['cashew', 'almond', 'pistachio', 'dates']],
  [['cold', 'cough', 'sore throat', 'immunity'], ['turmeric', 'pepper', 'ginger', 'cinnamon', 'clove']],
  [['digestion', 'gas', 'acidity'], ['ginger', 'chukku', 'cardamom', 'pepper']],
  [['biryani', 'pulao', 'curry', 'masala'], ['cardamom', 'clove', 'cinnamon', 'pepper', 'star', 'nutmeg', 'mace']],
  [['fish curry', 'meen', 'sour'], ['kudampuli', 'tamarind', 'valanpuli']],
  [['energy', 'protein', 'fasting', 'vrat'], ['dates', 'almond', 'cashew', 'raisin']],
];

function conceptRank(query: string, products: Product[]): string[] {
  const q = query.toLowerCase();
  const words = new Set(q.split(/[^a-z0-9]+/).filter((w) => w.length > 1));
  const expansion = new Map<string, number>();
  for (const [triggers, targets] of CONCEPTS) {
    if (triggers.some((t) => (t.includes(' ') ? q.includes(t) : words.has(t)))) {
      for (const t of targets) expansion.set(t, (expansion.get(t) ?? 0) + 1);
    }
  }
  if (!expansion.size) return [];
  return products
    .map((p) => {
      const hay = productText(p).toLowerCase();
      let s = 0;
      for (const [t, w] of expansion) if (hay.includes(t)) s += w;
      return { id: p.id, s };
    })
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, MAX_RESULTS)
    .map((x) => x.id);
}

export async function searchBySemantics(
  query: string,
  products: Product[]
): Promise<{ ids: string[]; mode: 'semantic' | 'concept' }> {
  const ai = await getAi();
  if (ai) {
    try {
      return { ids: await semanticRank(ai, query, products), mode: 'semantic' };
    } catch (err) {
      console.error('semantic search failed, using concept fallback', err);
    }
  }
  return { ids: conceptRank(query, products), mode: 'concept' };
}
