import { NextResponse } from 'next/server';
import { getCatalogSnapshot } from '@/data/catalog.server';
import { searchBySemantics } from '@/lib/server/semantic-search';
import { clientKeyFromHeaders, rateLimit } from '@/lib/server/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** GET /api/search?q=… → product ids ranked by meaning (best first). */
export async function GET(request: Request) {
  const limited = rateLimit(`search:${clientKeyFromHeaders(request.headers)}`, { limit: 60, windowMs: 60_000 });
  if (!limited.success) return NextResponse.json({ error: 'Too many requests' }, { status: 429 });

  const q = (new URL(request.url).searchParams.get('q') ?? '').replace(/\s+/g, ' ').trim().slice(0, 80);
  if (q.length < 2) return NextResponse.json({ ids: [], mode: 'none' });

  const { products } = await getCatalogSnapshot();
  const result = await searchBySemantics(q.toLowerCase(), products);
  return NextResponse.json(result);
}
