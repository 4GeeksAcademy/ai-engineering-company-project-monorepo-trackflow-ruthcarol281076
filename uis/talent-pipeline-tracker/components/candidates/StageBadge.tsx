import { STAGE_LABELS } from "@/types/labels";
import type { RecordStage } from "@/types/records";

export function StageBadge({ stage }: { stage: RecordStage }) {
  return (
    <span className="inline-flex rounded-full bg-mist px-3 py-1 text-xs font-bold text-teal-dark">
      {STAGE_LABELS[stage]}
    </span>
  );
}
