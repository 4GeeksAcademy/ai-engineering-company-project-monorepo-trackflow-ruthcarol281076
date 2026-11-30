"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { CandidateFilters } from "@/components/candidates/CandidateFilters";
import { CandidateTable } from "@/components/candidates/CandidateTable";
import { CreateCandidateModal } from "@/components/candidates/CreateCandidateModal";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Feedback } from "@/components/ui/Feedback";
import { LoadingState } from "@/components/ui/LoadingState";
import { Pagination } from "@/components/ui/Pagination";
import { useCandidates } from "@/hooks/useCandidates";

export function CandidateList() {
  const { status, data, error, reload } = useCandidates();
  const searchParams = useSearchParams().toString();
  const [createOpen, setCreateOpen] = useState(false);
  // El aviso se liga a la query en la que se creó: cualquier cambio de filtro o página lo retira.
  const [notice, setNotice] = useState<{ message: string; query: string } | null>(null);
  const visibleNotice = notice && notice.query === searchParams ? notice.message : null;

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CandidateFilters />
        <button
          type="button"
          onClick={() => {
            setNotice(null);
            setCreateOpen(true);
          }}
          className="rounded-xl bg-ink px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-teal-dark"
        >
          Nueva candidatura
        </button>
      </div>

      {visibleNotice && <Feedback type="success" message={visibleNotice} />}

      {createOpen && (
        <CreateCandidateModal
          onClose={() => setCreateOpen(false)}
          onCreated={(record) => {
            setNotice({ message: `Candidatura de ${record.full_name} registrada.`, query: searchParams });
            reload();
          }}
        />
      )}

      {status === "loading" && <LoadingState message="Cargando candidaturas…" />}

      {status === "error" && error && <ErrorState message={error.message} onRetry={reload} />}

      {status === "success" && data && data.data.length === 0 && (
        <EmptyState
          title="No hay candidaturas"
          description="Ninguna candidatura coincide con los filtros aplicados."
        />
      )}

      {status === "success" && data && data.data.length > 0 && (
        <>
          <p className="text-sm font-semibold text-ink/70">
            {data.total} candidaturas en total
          </p>
          <CandidateTable records={data.data} />
          <Pagination total={data.total} />
        </>
      )}
    </section>
  );
}
