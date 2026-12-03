"use client";

import { useState, type FormEvent } from "react";
import { FieldError } from "@/components/ui/FieldError";
import { Feedback } from "@/components/ui/Feedback";
import { useFormState } from "@/hooks/useFormState";
import {
  CANDIDATE_FIELD_LABELS,
  applyApiIssues,
  toRecordPayload,
  validateCandidateForm,
  type CandidateFieldName,
  type CandidateFormValues,
} from "@/services/candidateForm";
import { ApiError } from "@/services/http";
import type { RecordCreate } from "@/types/records";

interface CandidateFormProps {
  initialValues: CandidateFormValues;
  submitLabel: string;
  onSubmit: (payload: RecordCreate) => Promise<void>;
  onCancel: () => void;
  onBusyChange?: (busy: boolean) => void;
}

const FIELDS: { name: CandidateFieldName; type: string; required: boolean; placeholder?: string }[] = [
  { name: "full_name", type: "text", required: true, placeholder: "Ana García López" },
  { name: "email", type: "email", required: true, placeholder: "ana@ejemplo.com" },
  { name: "phone", type: "tel", required: true, placeholder: "+34 600 000 000" },
  { name: "position", type: "text", required: true, placeholder: "Desarrollador/a frontend" },
  { name: "experience_years", type: "number", required: true },
  { name: "linkedin_url", type: "url", required: false, placeholder: "https://linkedin.com/in/…" },
  { name: "cv_url", type: "url", required: false, placeholder: "https://…" },
];

const inputClass =
  "w-full rounded-xl border border-ink/15 bg-white px-3 py-2 text-sm text-ink focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/30 disabled:opacity-60 aria-[invalid=true]:border-coral";

/** Formulario de alta y edición de candidaturas. Valida antes de enviar y mapea los 422 a cada campo. */
export function CandidateForm({ initialValues, submitLabel, onSubmit, onCancel, onBusyChange }: CandidateFormProps) {
  const { values, errors, formError, setField, setErrors, setFormError } = useFormState(initialValues);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validateCandidateForm(values);
    setErrors(found);
    setFormError(null);
    if (Object.keys(found).length > 0) {
      event.currentTarget.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }

    setSubmitting(true);
    onBusyChange?.(true);
    try {
      await onSubmit(toRecordPayload(values));
    } catch (error) {
      if (error instanceof ApiError && error.kind === "validation") {
        setErrors(applyApiIssues(error.issues));
      }
      setFormError(error instanceof ApiError ? error.message : "No se ha podido guardar la candidatura. Inténtalo de nuevo.");
    } finally {
      setSubmitting(false);
      onBusyChange?.(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        {FIELDS.map(({ name, type, required, placeholder }) => {
          const errorId = `${name}-error`;
          const error = errors[name];
          return (
            <div key={name} className={name === "full_name" || name === "position" ? "sm:col-span-2" : undefined}>
              <label htmlFor={name} className="mb-1 flex gap-1 text-xs font-bold uppercase tracking-[.12em] text-ink/60">
                {CANDIDATE_FIELD_LABELS[name]}
                {required && <span className="text-coral" aria-hidden="true">*</span>}
              </label>
              <input
                id={name}
                name={name}
                type={type}
                step={name === "experience_years" ? "any" : undefined}
                value={values[name]}
                disabled={submitting}
                required={required}
                placeholder={placeholder}
                min={name === "experience_years" ? 0 : undefined}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? errorId : undefined}
                onChange={(event) => setField(name, event.target.value)}
                className={inputClass}
              />
              <FieldError id={errorId} message={error} />
            </div>
          );
        })}
      </div>

      <p className="text-xs text-ink/60">Los campos marcados con * son obligatorios.</p>

      {formError && <Feedback type="error" message={formError} />}

      <div className="flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="rounded-xl border border-ink/20 px-4 py-2 text-sm font-bold text-ink hover:bg-cream disabled:opacity-60"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-xl bg-ink px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-teal-dark disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Guardando…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
