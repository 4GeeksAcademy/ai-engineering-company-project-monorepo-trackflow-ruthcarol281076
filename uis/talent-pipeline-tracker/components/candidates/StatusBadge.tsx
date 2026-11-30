import { STATUS_LABELS } from "@/types/labels";
import type { RecordStatus } from "@/types/records";

const STATUS_CLASSES: Record<RecordStatus, string> = {
  received: "bg-ink/10 text-ink",
  in_progress: "bg-gold/40 text-ink",
  selected: "bg-teal/20 text-teal-dark",
  discarded: "bg-coral/15 text-coral",
};

export function StatusBadge({ status }: { status: RecordStatus }) {
  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold ${STATUS_CLASSES[status]}`}>
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
      {STATUS_LABELS[status]}
    </span>
  );
}
