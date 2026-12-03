"use client";

import { useListParams, PAGE_SIZE } from "@/hooks/useListParams";

export function Pagination({ total }: { total: number }) {
  const { page, setParams } = useListParams();
  const lastPage = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const first = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const last = Math.min(page * PAGE_SIZE, total);

  if (total === 0) return null;

  const buttonClass =
    "rounded-xl border border-ink/15 bg-white px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-mist disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <nav aria-label="Paginación" className="flex flex-col items-center justify-between gap-3 sm:flex-row">
      <p className="text-sm text-ink/70">
        {first}–{last} de {total}
      </p>
      <div className="flex items-center gap-3">
        <button type="button" className={buttonClass} disabled={page <= 1} onClick={() => setParams({ page: page - 1 })}>
          Anterior
        </button>
        <span className="text-sm font-semibold text-ink/70">
          Página {page} de {lastPage}
        </span>
        <button
          type="button"
          className={buttonClass}
          disabled={page >= lastPage}
          onClick={() => setParams({ page: page + 1 })}
        >
          Siguiente
        </button>
      </div>
    </nav>
  );
}
