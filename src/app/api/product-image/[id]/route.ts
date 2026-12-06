import { getCatalogSnapshot, getProductPicture } from '@/data/catalog.server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Serves a product's picture from the Sheet's Product Image column. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await getCatalogSnapshot(); // make sure the catalogue (and its pictures) are loaded
  const pic = getProductPicture(id);
  if (!pic) return new Response('Not found', { status: 404 });
  return new Response(new Uint8Array(pic.data), {
    headers: { 'content-type': pic.type, 'cache-control': 'public, max-age=300' },
  });
}
