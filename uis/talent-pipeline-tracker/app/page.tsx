import { Suspense } from "react";
import { CandidateList } from "@/components/candidates/CandidateList";
import { LoadingState } from "@/components/ui/LoadingState";

export default function CandidatesPage() {
  return (
    <Suspense fallback={<LoadingState message="Cargando candidaturas…" />}>
      <CandidateList />
    </Suspense>
  );
}
