"use client";

import { useState } from "react";
import { CandidateForm } from "@/components/candidates/CandidateForm";
import { Modal } from "@/components/ui/Modal";
import { toFormValues } from "@/services/candidateForm";
import { updateRecord } from "@/services/records";
import type { RecordOut } from "@/types/records";

interface EditCandidateModalProps {
  record: RecordOut;
  onClose: () => void;
  onUpdated: (record: RecordOut) => void;
}

/** Edición de candidatura (PUT /records/:id) en un modal precargado con los datos actuales. */
export function EditCandidateModal({ record, onClose, onUpdated }: EditCandidateModalProps) {
  const [busy, setBusy] = useState(false);
  const requestClose = () => {
    if (!busy) onClose();
  };

  return (
    <Modal title="Editar candidatura" onClose={requestClose} closeDisabled={busy}>
      <CandidateForm
        initialValues={toFormValues(record)}
        submitLabel="Guardar cambios"
        onCancel={requestClose}
        onBusyChange={setBusy}
        onSubmit={async (payload) => {
          const updated = await updateRecord(record.id, payload);
          onUpdated(updated);
          onClose();
        }}
      />
    </Modal>
  );
}
