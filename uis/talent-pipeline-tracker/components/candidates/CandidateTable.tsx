"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { StageBadge } from "@/components/candidates/StageBadge";
import { StatusBadge } from "@/components/candidates/StatusBadge";
import type { RecordOut } from "@/types/records";

export function CandidateTable({ records }: { records: RecordOut[] }) {
  const searchParams = useSearchParams();
  const query = searchParams.toString();
  // Se pasa el listado actual para que el enlace de vuelta del detalle conserve filtros y página.
  const fromParam = query ? `?from=${encodeURIComponent(`/?${query}`)}` : "";

  return (
    <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white shadow-soft">
      <table className="min-w-full divide-y divide-ink/10 text-left text-sm">
        <thead className="bg-mist/60 text-xs font-bold uppercase tracking-[.12em] text-ink/60">
          <tr>
            <th scope="col" className="px-5 py-3">Nombre</th>
            <th scope="col" className="px-5 py-3">Puesto</th>
            <th scope="col" className="px-5 py-3">Estado</th>
            <th scope="col" className="px-5 py-3">Etapa</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-ink/10">
          {records.map((record) => (
            <tr key={record.id} className="transition-colors hover:bg-mist/40">
              <td className="px-5 py-4 font-semibold text-ink">
                <Link href={`/candidates/${record.id}${fromParam}`} className="hover:text-teal-dark hover:underline">
                  {record.full_name}
                </Link>
              </td>
              <td className="px-5 py-4 text-ink/80">{record.position}</td>
              <td className="px-5 py-4">
                <StatusBadge status={record.status} />
              </td>
              <td className="px-5 py-4">
                <StageBadge stage={record.stage} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
