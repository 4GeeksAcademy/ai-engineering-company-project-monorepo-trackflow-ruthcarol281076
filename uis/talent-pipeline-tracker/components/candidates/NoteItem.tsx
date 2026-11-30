import type { Note } from "@/types/records";

interface NoteItemProps {
  note: Note;
  confirming: boolean;
  deleting: boolean;
  disabled: boolean;
  onRequestDelete: () => void;
  onCancelDelete: () => void;
  onConfirmDelete: () => void;
}

function formatDateTime(value: string): string {
  return new Date(value).toLocaleString("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const actionClass =
  "rounded-lg px-3 py-1.5 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-60";

export function NoteItem({
  note,
  confirming,
  deleting,
  disabled,
  onRequestDelete,
  onCancelDelete,
  onConfirmDelete,
}: NoteItemProps) {
  return (
    <li className="space-y-2 rounded-xl border border-ink/10 bg-cream/60 p-4">
      <div className="flex items-start justify-between gap-4">
        <p className="whitespace-pre-line break-words text-sm text-ink">{note.content}</p>
        {!confirming && (
          <button
            type="button"
            onClick={onRequestDelete}
            disabled={disabled}
            className={`${actionClass} shrink-0 text-coral hover:bg-coral/10`}
          >
            Eliminar
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <time dateTime={note.created_at} className="text-xs font-semibold text-ink/60">
          {formatDateTime(note.created_at)}
        </time>
        {confirming && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-ink/70">¿Eliminar esta nota?</span>
            <button
              type="button"
              onClick={onConfirmDelete}
              disabled={disabled}
              className={`${actionClass} bg-coral text-white hover:bg-coral/90`}
            >
              {deleting ? "Eliminando…" : "Sí, eliminar"}
            </button>
            <button
              type="button"
              onClick={onCancelDelete}
              disabled={disabled}
              className={`${actionClass} border border-ink/20 text-ink hover:bg-white`}
            >
              Cancelar
            </button>
          </div>
        )}
      </div>
    </li>
  );
}
