"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError } from "@/services/http";
import { listRecords } from "@/services/records";
import type { RecordsPage } from "@/types/records";
import { PAGE_SIZE, useListParams } from "./useListParams";

export type AsyncStatus = "loading" | "success" | "error";

interface CandidatesState {
  requestKey: string;
  status: AsyncStatus;
  data: RecordsPage | null;
  error: ApiError | null;
}

/** Obtiene el listado con los filtros actuales de la URL. Cada cambio de filtro o página vuelve a pedir datos. */
export function useCandidates() {
  const { status, stage, search, page } = useListParams();
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState<CandidatesState | null>(null);

  const requestKey = `${status ?? ""}|${stage ?? ""}|${search.trim()}|${page}|${reloadKey}`;

  useEffect(() => {
    let cancelled = false;

    listRecords({ status, stage, search: search.trim() || undefined, page, limit: PAGE_SIZE })
      .then((data) => {
        if (!cancelled) setState({ requestKey, status: "success", data, error: null });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        const apiError =
          error instanceof ApiError ? error : new ApiError("unknown", "No se han podido cargar las candidaturas.");
        setState({ requestKey, status: "error", data: null, error: apiError });
      });

    return () => {
      cancelled = true;
    };
  }, [requestKey, status, stage, search, page]);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  // Un resultado de otra petición cuenta como carga: así no hace falta resetear el estado dentro del efecto.
  const current: CandidatesState =
    state && state.requestKey === requestKey
      ? state
      : { requestKey, status: "loading", data: null, error: null };

  return { status: current.status, data: current.data, error: current.error, reload };
}
