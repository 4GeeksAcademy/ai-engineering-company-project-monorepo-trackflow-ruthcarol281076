"use client";

import { useState } from "react";
import { ApiError } from "@/services/http";
import { patchRecord } from "@/services/records";
import type { RecordOut, RecordPatch, RecordStage, RecordStatus } from "@/types/records";
import { RECORD_STAGES, RECORD_STATUSES, STAGE_LABELS, STATUS_LABELS } from "@/types/labels";

interface StatusStageControlsProps {
  record: RecordOut;
  onUpdated: (record: RecordOut) => void;
}

type Feedback = { type: "success" | "error"; message: string } | null;

const selectClass =
  "w-full rounded-xl border border-ink/15 bg-white px-3 py-2 text-sm font-semibold text-ink focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/30 disabled:opacity-60";

/** Cambia estado o etapa con un solo selector: cada cambio lanza un PATCH. */
export function StatusStageControls({ record, onUpdated }: StatusStageControlsProps) {
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);

  async function save(patch: RecordPatch, successMessage: (updated: RecordOut) => string) {
    setSaving(true);
    setFeedback(null);
    try {
      const updated = await patchRecord(record.id, patch);
      onUpdated(updated);
      setFeedback({ type: "success", message: successMessage(updated) });
    } catch (error) {
      const message = error instanceof ApiError ? error.message : "No se ha podido actualizar la candidatura.";
      setFeedback({ type: "error", message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-2xl border border-ink/10 bg-white p-5 shadow-soft">
      <div className="grid gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-1 text-xs font-bold uppercase tracking-[.12em] text-ink/60">
          Estado
          <select
            value={record.status}
            disabled={saving}
            onChange={(event) => {
              const status = event.target.value as RecordStatus;
              void save({ status }, (updated) => `Estado actualizado a «${STATUS_LABELS[updated.status]}».`);
            }}
            className={selectClass}
          >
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
            value={record.stage}
            disabled={saving}
            onChange={(event) => {
              const stage = event.target.value as RecordStage;
              void save({ stage }, (updated) => `Etapa actualizada a «${STAGE_LABELS[updated.stage]}».`);
            }}
            className={selectClass}
          >
            {RECORD_STAGES.map((value) => (
              <option key={value} value={value}>
                {STAGE_LABELS[value]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {saving && (
        <p role="status" className="mt-3 text-sm font-semibold text-teal-dark">
          Guardando cambios…
        </p>
      )}
      {!saving && feedback && (
        <p
          role={feedback.type === "error" ? "alert" : "status"}
          className={`mt-3 text-sm font-semibold ${feedback.type === "error" ? "text-coral" : "text-teal-dark"}`}
        >
          {feedback.message}
        </p>
      )}
    </div>
  );
}
