export function LoadingState({ message = "Cargando…" }: { message?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 rounded-2xl border border-ink/10 bg-white p-10 text-sm font-semibold text-ink/70">
      <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-teal border-t-transparent" />
      {message}
    </div>
  );
}
