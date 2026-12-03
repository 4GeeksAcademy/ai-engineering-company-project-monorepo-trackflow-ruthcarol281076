import Link from "next/link";

export default function CandidateNotFound() {
  return (
    <section className="space-y-4 rounded-2xl border border-ink/10 bg-white p-8 text-center shadow-soft">
      <h1 className="font-display text-2xl font-bold text-ink">Candidatura no encontrada</h1>
      <p className="text-sm text-ink/70">
        No existe ninguna candidatura con este identificador. Puede que el enlace sea incorrecto o que la candidatura
        se haya eliminado.
      </p>
      <Link href="/" className="inline-flex text-sm font-semibold text-teal-dark hover:underline">
        Volver al listado
      </Link>
    </section>
  );
}
