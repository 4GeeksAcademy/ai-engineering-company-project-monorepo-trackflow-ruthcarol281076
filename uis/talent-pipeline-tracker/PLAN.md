# PLAN — Talent Pipeline Tracker

Phased work plan derived from [`SPEC.md`](./SPEC.md) (§13). Each phase is implemented separately: once it is finished it is validated, reported, and approval is requested before moving to the next one.

## Status

| Phase | Goal | Depends on | Status |
| --- | --- | --- | --- |
| **F0 — Documentation base** | SPEC approved and translated. | — | Completed |
| **F1 — Data layer** | Types and API access, no UI. | F0 | Completed |
| **F2 — List** | RF-01, RF-02, and RF-08 on `/`. | F1 | Completed (validated in the browser) |
| **F3 — Detail and status/stage change** | RF-03 and RF-04. | F1 | Completed (validated in browser) |
| **F4 — Notes** | RF-05. | F3 | Completed (validated in browser) |
| **F5 — Create and edit modals** | RF-06, RF-07, and the "Nueva candidatura" button (TK-06). | F2, F3 | Completed (validated in browser; adjustments applied: notice tied to filters and actions, decimals in experience years, close locked during submit) |
| **F6 — Closing** | Review of §11 and documentation. | F2–F5 | Completed (code review, README updated, and manual §11 walkthrough and visual check approved) |

## Phases

### F0 — Documentation base

- `SPEC.es.md` as the source and `SPEC.md` as the translation.
- Link from `CONTEXT.md` to `SPEC.md` and from `CONTEXT.es.md` to `SPEC.es.md`.

### F1 — Data layer

**Deliverables**

- `types/records.ts`: types from §4 of the SPEC.
- `types/labels.ts`: status and stage labels (TK-05).
- `services/config.ts`: API base URL read from `NEXT_PUBLIC_API_URL` (defined in `.env.local`).
- `services/http.ts`: `fetch` client with `async/await` and normalized errors (`ApiError` with HTTP code and readable message; supports `{"error": "..."}` for 404 and `{"detail": [...]}` for 422).
- `services/records.ts`: one function per endpoint (`listRecords`, `getRecord`, `createRecord`, `updateRecord`, `patchRecord`, `listNotes`, `addNote`, `deleteNote`).

**Validation**: `npm run lint` and `npm run build`. No UI, so there is no manual browser check.

### F2 — List

**Deliverables**: `useCandidates`, `CandidateList`, `CandidateTable`, `CandidateFilters`, `Pagination`, `StatusBadge`, `StageBadge`, `LoadingState`, `ErrorState`, `EmptyState`, `app/page.tsx`. Filters, search (300 ms), and page in the URL (TK-03).

**Validation**: lint and build. Manual: filters, search, reload with filters, pagination, error with the network disabled.

### F3 — Detail and status/stage change

**Deliverables**: `useCandidate`, `CandidateDetail`, `StatusStageControls`, `app/candidates/[id]/page.tsx`, `not-found.tsx`. Back link that keeps the filters.

**Validation**: lint and build. Manual: valid ID, non-existent ID (404), PATCH of status and stage.

### F4 — Notes

**Deliverables**: `useNotes`, `NotesPanel`, `NoteItem`. Add, delete with confirmation, and refresh of the counter.

**Validation**: lint and build. Manual check on the playground with test notes, which are deleted at the end.

### F5 — Create and edit modals

**Deliverables**: `Modal`, `FieldError`, `Feedback`, `CandidateForm`, `useFormState`, `CreateCandidateModal`, `EditCandidateModal`, and the "Nueva candidatura" and "Editar" buttons.

**Validation**: lint and build. Manual: field validation, per-field 422, Escape, focus trapped and returned, success and error.

### F6 — Closing

**Deliverables**: full review of the §11 acceptance criteria, updated project README, and SPEC and translation kept in sync if they change.

**Validation**: final lint and build, and a walkthrough of §11 against the API.

## Execution rules

- One phase at a time. Do not move to the next one without approval.
- Maximum two correction attempts for an error; after that, report the failure.
- No external state management libraries.
- No automated tests unless explicitly requested.
