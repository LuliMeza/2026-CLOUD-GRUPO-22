"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { EndpointContract, EndpointResponse } from "@cloud-grupo-22/shared";
import type { ApiErrorCode } from "@/messages/api-errors";
import type { ApiResult } from "@/services/api";

interface ApiState<T> {
  /** La última respuesta. Se conserva mientras llega la siguiente, para que un listado no parpadee. */
  data: T | null;
  error: ApiErrorCode | null;
  loading: boolean;
}

/**
 * Pide datos al montar y cada vez que cambia `key` (el id, o los filtros en texto). Si llegan
 * respuestas desordenadas, vale la del último pedido.
 *
 *   const { data, error, loading, reload } = useApi(() => getMateria(id), id);
 */
export function useApi<C extends EndpointContract>(request: () => Promise<ApiResult<C>>, key: string) {
  const [state, setState] = useState<ApiState<EndpointResponse<C>>>({ data: null, error: null, loading: true });
  const requestRef = useRef(request);
  const lastCall = useRef(0);

  useEffect(() => {
    requestRef.current = request;
  });

  const reload = useCallback(async () => {
    const call = ++lastCall.current;
    setState((s) => ({ ...s, loading: true }));
    const result = await requestRef.current();
    if (call !== lastCall.current) return;
    setState(
      result.ok
        ? { data: result.data, error: null, loading: false }
        : { data: null, error: result.code as ApiErrorCode, loading: false },
    );
  }, []);

  useEffect(() => {
    void reload();
    return () => {
      // Descarta la respuesta de un pedido que ya no interesa.
      lastCall.current++;
    };
  }, [key, reload]);

  return { ...state, reload };
}
