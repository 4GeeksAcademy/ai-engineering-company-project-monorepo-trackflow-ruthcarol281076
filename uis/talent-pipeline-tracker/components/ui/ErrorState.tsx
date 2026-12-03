export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-start gap-4 rounded-2xl border border-coral/40 bg-white p-6 shadow-soft">
      <p className="font-semibold text-coral">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="rounded-xl bg-ink px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-teal-dark"
        >
          Reintentar
        </button>
      )}
    </div>
  );
}
