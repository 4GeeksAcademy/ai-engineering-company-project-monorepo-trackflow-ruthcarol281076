"use client";

import Link from "next/link";
import { notFound } from "next/navigation";
import { useState } from "react";
import { EditCandidateModal } from "@/components/candidates/EditCandidateModal";
import { NotesPanel } from "@/components/candidates/NotesPanel";
import { StageBadge } from "@/components/candidates/StageBadge";
import { StatusBadge } from "@/components/candidates/StatusBadge";
import { StatusStageControls } from "@/components/candidates/StatusStageControls";
import { ErrorState } from "@/components/ui/ErrorState";
import { Feedback } from "@/components/ui/Feedback";
import { LoadingState } from "@/components/ui/LoadingState";
import { useCandidate } from "@/hooks/useCandidate";
import type { RecordOut } from "@/types/records";

interface CandidateDetailProps {
  id: string;
  backHref: string;
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
}

function formatExperience(years: number): string {
  return `${years} ${years === 1 ? "año" : "años"}`;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <dt className="text-xs font-bold uppercase tracking-[.12em] text-ink/60">{label}</dt>
      <dd className="break-words text-sm font-medium text-ink">{children}</dd>
    </div>
  );
}

function ExternalLink({ href, label }: { href: string | null; label: string }) {
  if (!href) return <span className="text-ink/50">No indicado</span>;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="font-semibold text-teal-dark hover:underline">
      {label}
    </a>
  );
}

function RecordFields({ record }: { record: RecordOut }) {
  return (
    <dl className="grid gap-5 rounded-2xl border border-ink/10 bg-white p-5 shadow-soft sm:grid-cols-2 lg:grid-cols-3">
      <Field label="Nombre completo">{record.full_name}</Field>
      <Field label="Email">
        <a href={`mailto:${record.email}`} className="font-semibold text-teal-dark hover:underline">
          {record.email}
        </a>
      </Field>
      <Field label="Teléfono">{record.phone || "No indicado"}</Field>
      <Field label="Puesto">{record.position}</Field>
      <Field label="LinkedIn">
        <ExternalLink href={record.linkedin_url} label="Ver perfil" />
      </Field>
      <Field label="CV">
        <ExternalLink href={record.cv_url} label="Abrir CV" />
      </Field>
      <Field label="Años de experiencia">{formatExperience(record.experience_years)}</Field>
      <Field label="Fecha de aplicación">{formatDate(record.applied_at)}</Field>
      <Field label="Estado">
        <StatusBadge status={record.status} />
      </Field>
      <Field label="Etapa">
        <StageBadge stage={record.stage} />
      </Field>
    </dl>
  );
}

export function CandidateDetail({ id, backHref }: CandidateDetailProps) {
  const { status, data, error, reload, updateRecord } = useCandidate(id);
  const [editOpen, setEditOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  if (status === "error" && error?.kind === "not_found") notFound();

  return (
    <section className="space-y-5">
      <Link href={backHref} className="inline-flex text-sm font-semibold text-teal-dark hover:underline">
        ← Volver al listado
      </Link>

      {status === "loading" && <LoadingState message="Cargando candidatura…" />}

      {status === "error" && error && <ErrorState message={error.message} onRetry={reload} />}

      {status === "success" && data && (
        <>
          <header className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <h1 className="font-display text-3xl font-bold text-ink">{data.full_name}</h1>
              <p className="text-sm font-semibold text-ink/70">{data.position}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setNotice(null);
                setEditOpen(true);
              }}
              className="rounded-xl border border-ink/20 px-4 py-2 text-sm font-bold text-ink hover:bg-cream"
            >
              Editar
            </button>
          </header>

          {notice && <Feedback type="success" message={notice} />}

          {editOpen && (
            <EditCandidateModal
              record={data}
              onClose={() => setEditOpen(false)}
              onUpdated={(record) => {
                updateRecord(record);
                setNotice("Candidatura actualizada.");
              }}
            />
          )}

          <StatusStageControls
            record={data}
            onUpdated={(updated) => {
              setNotice(null);
              updateRecord(updated);
            }}
          />
          <RecordFields record={data} />
          <NotesPanel recordId={data.id} onWrite={() => setNotice(null)} />
        </>
      )}
    </section>
  );
}
