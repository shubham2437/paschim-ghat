'use client';

import { useEffect, useState } from 'react';

/** Product ids ranked by meaning for `query` (debounced). Empty until the
 * server answers or if it fails, so callers fall back to keyword matching. */
export function useSemanticIds(query: string): string[] {
  const [result, setResult] = useState<{ q: string; ids: string[] }>({ q: '', ids: [] });
  const q = query.trim();

  useEffect(() => {
    if (q.length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: controller.signal })
        .then((r) => (r.ok ? (r.json() as Promise<{ ids: string[] }>) : { ids: [] }))
        .then((j) => setResult({ q, ids: j.ids }))
        .catch(() => {});
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [q]);

  // Ignore answers for an older query.
  return result.q === q ? result.ids : [];
}
