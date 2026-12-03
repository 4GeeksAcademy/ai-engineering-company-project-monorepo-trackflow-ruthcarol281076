"use client";

import { useState } from "react";
import { CandidateForm } from "@/components/candidates/CandidateForm";
import { Modal } from "@/components/ui/Modal";
import { EMPTY_CANDIDATE_FORM } from "@/services/candidateForm";
import { createRecord } from "@/services/records";
import type { RecordOut } from "@/types/records";

interface CreateCandidateModalProps {
  onClose: () => void;
  onCreated: (record: RecordOut) => void;
}

/** Alta de candidatura (POST /records) en un modal. Al éxito se cierra y avisa al listado. */
export function CreateCandidateModal({ onClose, onCreated }: CreateCandidateModalProps) {
  const [busy, setBusy] = useState(false);
  const requestClose = () => {
    if (!busy) onClose();
  };

  return (
    <Modal title="Nueva candidatura" onClose={requestClose} closeDisabled={busy}>
      <CandidateForm
        initialValues={EMPTY_CANDIDATE_FORM}
        submitLabel="Registrar candidatura"
        onCancel={requestClose}
        onBusyChange={setBusy}
        onSubmit={async (payload) => {
          const record = await createRecord(payload);
          onCreated(record);
          onClose();
        }}
      />
    </Modal>
  );
}
