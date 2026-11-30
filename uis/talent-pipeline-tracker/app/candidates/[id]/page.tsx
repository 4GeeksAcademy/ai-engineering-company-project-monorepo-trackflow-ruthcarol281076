import { Suspense } from "react";
import { CandidateDetail } from "@/components/candidates/CandidateDetail";
import { LoadingState } from "@/components/ui/LoadingState";

interface CandidatePageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string | string[] }>;
}

/** Solo acepta rutas internas para el enlace de vuelta; cualquier otro valor vuelve al listado. */
function safeBackHref(from: string | string[] | undefined): string {
  const value = Array.isArray(from) ? from[0] : from;
  return value && value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\") ? value : "/";
}

async function CandidateDetailRoute({ params, searchParams }: CandidatePageProps) {
  const { id } = await params;
  const { from } = await searchParams;
  return <CandidateDetail id={id} backHref={safeBackHref(from)} />;
}

export default function CandidatePage(props: CandidatePageProps) {
  return (
    <Suspense fallback={<LoadingState message="Cargando candidatura…" />}>
      <CandidateDetailRoute {...props} />
    </Suspense>
  );
}
