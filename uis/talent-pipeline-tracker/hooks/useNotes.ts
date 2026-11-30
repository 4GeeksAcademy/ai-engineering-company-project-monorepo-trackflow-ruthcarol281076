"use client";

import { useCallback, useEffect, useState } from "react";
import type { AsyncStatus } from "@/hooks/useCandidates";
import { ApiError } from "@/services/http";
import { addNote, deleteNote, listNotes } from "@/services/records";
import type { Note } from "@/types/records";

interface NotesState {
  requestKey: string;
  status: AsyncStatus;
  notes: Note[];
  error: ApiError | null;
}

/**
 * Lista las notas de una candidatura. `addNote` y `removeNote` actualizan la lista
 * localmente tras la respuesta de la API, sin volver a pedir todo el listado.
 */
export function useNotes(recordId: string) {
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState<NotesState | null>(null);

  const requestKey = `${recordId}|${reloadKey}`;

  useEffect(() => {
    let cancelled = false;

    listNotes(recordId)
      .then((notes) => {
        if (!cancelled) setState({ requestKey, status: "success", notes, error: null });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        const apiError =
          error instanceof ApiError ? error : new ApiError("unknown", "No se han podido cargar las notas.");
        setState({ requestKey, status: "error", notes: [], error: apiError });
      });

    return () => {
      cancelled = true;
    };
  }, [requestKey, recordId]);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  const current: NotesState =
    state && state.requestKey === requestKey ? state : { requestKey, status: "loading", notes: [], error: null };

  const add = useCallback(
    async (content: string) => {
      const note = await addNote(recordId, { content });
      setState((previous) =>
        previous && previous.requestKey === requestKey
          ? { ...previous, notes: [note, ...previous.notes] }
          : previous,
      );
      return note;
    },
    [recordId, requestKey],
  );

  const remove = useCallback(
    async (noteId: string) => {
      await deleteNote(recordId, noteId);
      setState((previous) =>
        previous && previous.requestKey === requestKey
          ? { ...previous, notes: previous.notes.filter((note) => note.id !== noteId) }
          : previous,
      );
    },
    [recordId, requestKey],
  );

  return { status: current.status, notes: current.notes, error: current.error, reload, add, remove };
}
