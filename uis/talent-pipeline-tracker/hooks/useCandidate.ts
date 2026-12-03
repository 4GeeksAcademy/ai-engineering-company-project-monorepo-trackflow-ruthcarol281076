"use client";

import { useCallback, useEffect, useState } from "react";
import type { AsyncStatus } from "@/hooks/useCandidates";
import { ApiError } from "@/services/http";
import { getRecord } from "@/services/records";
import type { RecordOut } from "@/types/records";

interface CandidateState {
  requestKey: string;
  status: AsyncStatus;
  data: RecordOut | null;
  error: ApiError | null;
}

/** Obtiene una candidatura por ID. `updateRecord` sustituye los datos tras un PATCH sin volver a pedirlos. */
export function useCandidate(id: string) {
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState<CandidateState | null>(null);

  const requestKey = `${id}|${reloadKey}`;

  useEffect(() => {
    let cancelled = false;

    getRecord(id)
      .then((data) => {
        if (!cancelled) setState({ requestKey, status: "success", data, error: null });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        const apiError =
          error instanceof ApiError ? error : new ApiError("unknown", "No se ha podido cargar la candidatura.");
        setState({ requestKey, status: "error", data: null, error: apiError });
      });

    return () => {
      cancelled = true;
    };
  }, [requestKey, id]);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  const updateRecord = useCallback(
    (record: RecordOut) => {
      setState((previous) => (previous && previous.requestKey === requestKey ? { ...previous, data: record } : previous));
    },
    [requestKey],
  );

  const current: CandidateState =
    state && state.requestKey === requestKey
      ? state
      : { requestKey, status: "loading", data: null, error: null };

  return { status: current.status, data: current.data, error: current.error, reload, updateRecord };
}
