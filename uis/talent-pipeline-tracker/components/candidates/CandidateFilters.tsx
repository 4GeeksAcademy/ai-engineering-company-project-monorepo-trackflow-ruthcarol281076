"use client";

import { useEffect, useState } from "react";
import { useListParams } from "@/hooks/useListParams";
import { RECORD_STAGES, RECORD_STATUSES, STAGE_LABELS, STATUS_LABELS } from "@/types/labels";

const SEARCH_DEBOUNCE_MS = 300;

const selectClass =
  "rounded-xl border border-ink/15 bg-white px-3 py-2 text-sm font-semibold text-ink focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/30";

export function CandidateFilters() {
  const { status, stage, search, setParams } = useListParams();
  const [draft, setDraft] = useState(search);
  const [syncedSearch, setSyncedSearch] = useState(search);

  // Si la URL cambia desde fuera (p. ej. al navegar atrás), se resincroniza el borrador durante el render.
  if (search !== syncedSearch) {
    setSyncedSearch(search);
    setDraft(search);
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      if (draft.trim() !== search.trim()) setParams({ search: draft.trim(), page: undefined });
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [draft, search, setParams]);

  return (
    <div className="grid gap-3 rounded-2xl border border-ink/10 bg-white p-4 shadow-soft md:grid-cols-[1fr_auto_auto]">
      <label className="flex flex-col gap-1 text-xs font-bold uppercase tracking-[.12em] text-ink/60">
        Buscar por nombre o email
        <input
          type="search"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Ej.: Ana García"
          className={`${selectClass} normal-case tracking-normal font-medium`}
        />
      </label>
      <label className="flex flex-col gap-1 text-xs font-bold uppercase tracking-[.12em] text-ink/60">
        Estado
        <select
          value={status ?? ""}
          onChange={(event) => setParams({ status: event.target.value || undefined, page: undefined })}
          className={selectClass}
        >
          <option value="">Todos</option>
          {RECORD_STATUSES.map((value) => (
            <option key={value} value={value}>
              {STATUS_LABELS[value]}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs font-bold uppercase tracking-[.12em] text-ink/60">
        Etapa
        <select
          value={stage ?? ""}
          onChange={(event) => setParams({ stage: event.target.value || undefined, page: undefined })}
          className={selectClass}
        >
          <option value="">Todas</option>
          {RECORD_STAGES.map((value) => (
            <option key={value} value={value}>
              {STAGE_LABELS[value]}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
