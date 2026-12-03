"use client";

import { useState, type FormEvent } from "react";
import { NoteItem } from "@/components/candidates/NoteItem";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingState } from "@/components/ui/LoadingState";
import { useNotes } from "@/hooks/useNotes";
import { ApiError } from "@/services/http";

interface NotesPanelProps {
  recordId: string;
  onWrite?: () => void;
}

type Feedback = { type: "success" | "error"; message: string } | null;

const textareaClass =
  "w-full rounded-xl border border-ink/15 bg-white px-3 py-2 text-sm text-ink focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/30 disabled:opacity-60";

/** Notas internas de una candidatura: listado con estados, alta con validación y baja con confirmación. */
export function NotesPanel({ recordId, onWrite }: NotesPanelProps) {
  const { status, notes, error, reload, add, remove } = useNotes(recordId);
  const [draft, setDraft] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);

  const busy = saving || deletingId !== null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = draft.trim();
    if (!content) {
      setFormError("Escribe el contenido de la nota antes de guardarla.");
      return;
    }

    setFormError(null);
    setFeedback(null);
    onWrite?.();
    setSaving(true);
    try {
      await add(content);
      setDraft("");
      setFeedback({ type: "success", message: "Nota añadida." });
    } catch (err) {
      setFeedback({ type: "error", message: errorMessage(err, "No se ha podido añadir la nota.") });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(noteId: string) {
    setFeedback(null);
    onWrite?.();
    setDeletingId(noteId);
    try {
      await remove(noteId);
      setFeedback({ type: "success", message: "Nota eliminada." });
    } catch (err) {
      setFeedback({ type: "error", message: errorMessage(err, "No se ha podido eliminar la nota.") });
    } finally {
      setDeletingId(null);
      setPendingDeleteId(null);
    }
  }

  return (
    <section aria-labelledby="notes-title" className="space-y-4 rounded-2xl border border-ink/10 bg-white p-5 shadow-soft">
      <header className="flex items-baseline justify-between gap-3">
        <h2 id="notes-title" className="font-display text-xl font-bold text-ink">
          Notas internas
        </h2>
        {status === "success" && (
          <span className="text-sm font-semibold text-ink/60">
            {notes.length} {notes.length === 1 ? "nota" : "notas"}
          </span>
        )}
      </header>

      <form onSubmit={handleSubmit} noValidate className="space-y-2">
        <label htmlFor="note-content" className="text-xs font-bold uppercase tracking-[.12em] text-ink/60">
          Nueva nota
        </label>
        <textarea
          id="note-content"
          rows={3}
          value={draft}
          disabled={saving}
          onChange={(event) => {
            setDraft(event.target.value);
            if (formError) setFormError(null);
          }}
          aria-invalid={formError ? true : undefined}
          aria-describedby={formError ? "note-content-error" : undefined}
          className={textareaClass}
          placeholder="Anota una observación de la entrevista o del proceso"
        />
        {formError && (
          <p id="note-content-error" className="text-sm font-semibold text-coral">
            {formError}
          </p>
        )}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-ink px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-teal-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Guardando nota…" : "Añadir nota"}
          </button>
        </div>
      </form>

      {feedback && (
        <p
          role={feedback.type === "error" ? "alert" : "status"}
          className={`text-sm font-semibold ${feedback.type === "error" ? "text-coral" : "text-teal-dark"}`}
        >
          {feedback.message}
        </p>
      )}

      {status === "loading" && <LoadingState message="Cargando notas…" />}

      {status === "error" && error && <ErrorState message={error.message} onRetry={reload} />}

      {status === "success" && notes.length === 0 && (
        <EmptyState title="Sin notas" description="Todavía no hay notas internas en esta candidatura." />
      )}

      {status === "success" && notes.length > 0 && (
        <ul className="space-y-3">
          {notes.map((note) => (
            <NoteItem
              key={note.id}
              note={note}
              confirming={pendingDeleteId === note.id}
              deleting={deletingId === note.id}
              disabled={busy}
              onRequestDelete={() => {
                setFeedback(null);
                setPendingDeleteId(note.id);
              }}
              onCancelDelete={() => setPendingDeleteId(null)}
              onConfirmDelete={() => void handleDelete(note.id)}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback;
}
