"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

const SEARCH_DELAY_MS = 300;

/**
 * Filtros y página de un listado. Se guardan en la URL, así se conservan al recargar o al volver
 * del detalle con "Atrás".
 *
 * - `filters` y `page` cambian al instante: son para los campos.
 * - `query` los sigue con una espera corta, para no pedir datos con cada tecla.
 *
 * La página que lo usa va dentro de <Suspense>, porque lee la URL.
 */
export function useListFilters<K extends string>(names: readonly K[]) {
  const params = useSearchParams();
  const [state, setState] = useState(() => ({
    filters: Object.fromEntries(names.map((n) => [n, params.get(n) ?? ""])) as Record<K, string>,
    page: Math.max(1, Math.trunc(Number(params.get("page"))) || 1),
  }));
  const [query, setQuery] = useState(state);

  useEffect(() => {
    if (state === query) return;
    const timer = setTimeout(() => {
      setQuery(state);
      const search = new URLSearchParams(Object.entries<string>(state.filters).filter(([, value]) => value));
      if (state.page > 1) search.set("page", String(state.page));
      window.history.replaceState(null, "", search.size > 0 ? `?${search}` : window.location.pathname);
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [state, query]);

  return useMemo(
    () => ({
      ...state,
      query,
      active: Object.values<string>(state.filters).some(Boolean),
      /** Cambiar un filtro vuelve a la página 1. */
      setFilter: (name: K, value: string) => setState((s) => ({ filters: { ...s.filters, [name]: value }, page: 1 })),
      setPage: (page: number) => setState((s) => ({ ...s, page })),
      clear: () =>
        setState((s) => ({
          filters: Object.fromEntries(Object.keys(s.filters).map((n) => [n, ""])) as Record<K, string>,
          page: 1,
        })),
    }),
    [state, query],
  );
}
