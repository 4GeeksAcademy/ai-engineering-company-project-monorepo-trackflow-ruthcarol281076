# SPEC — Frontend of the Talent Pipeline Tracker

> Spanish version (primary): [`SPEC.es.md`](./SPEC.es.md). In case of any difference, the Spanish document prevails.

## 1. Summary and objectives

TrackFlow's People & Talent team is running the selection process for the **Asistente de Dirección** role (Zaragoza office), which has received more than 100 applications. Today tracking is done in a spreadsheet, scattered notes, and emails, which has led to lost notes and outdated statuses.

This tool is the **internal frontend** that consumes the already deployed Talent Tracker REST API. Objectives:

- See all applications at a glance (name, position, status, and stage).
- Filter by status and stage, and search by name or email, without reloading the page.
- Open an application's detail without losing the context of the list.
- Change status or stage, manage internal notes, and create and edit applications.
- Always communicate the state of each asynchronous operation (loading, success, error).

It is an internal tool that real people will use from day one: it must not fail silently.

## 2. Context and sources

- **Company:** TrackFlow (last-mile logistics and warehouse management, Los Angeles and Zaragoza). The tool is built by TrackFlow Tech for People & Talent.
- **Technical context:** [`CONTEXT.md`](../../CONTEXT.md) at the root.
- **Assignment briefing:** [`BRIEFING.md`](./BRIEFING.md) in this folder.
- **API:** Talent Tracker API (`https://playground.4geeks.com/tracker/api/v1`). Documentation at `/tracker/api/v1/docs` and OpenAPI at `/tracker/api/v1/openapi.json`.

The API is shared by all the course contexts: **its fields and values are not adapted**. The interface does translate those values into Spanish labels.

## 3. Implementation decisions

### TK-01 — Stack

Next.js (App Router) + React + TypeScript, with Tailwind CSS and ESLint, created with `create-next-app` in `uis/talent-pipeline-tracker`. No state management libraries: state lives in hooks and components.

Next.js is approved for this application by explicit assignment. `CONTEXT.md` has already been updated, because it stated that the interfaces in `uis/` are static HTML without frameworks.

### TK-02 — API access

- All communication goes through a single layer in `services/` (a `fetch` client with `async/await`), which returns typed data or throws a normalized error.
- The base URL is defined in `services/config.ts`, with a default value pointing to the playground. The API requires no authentication.
- Calls are made from client components (`"use client"`) through hooks, because the list and the detail change after every interaction. Server Actions are not used in this milestone.

### TK-03 — List state in the URL

Filters, search, and page live in the query parameters (`status`, `stage`, `search`, `page`), read with `useSearchParams` and updated with `router.replace` (without a full reload). This way they are preserved when returning from the detail.

- Search is applied with a 300 ms delay after the last keystroke.
- Filters are applied on the server through the parameters the API already supports (`status`, `stage`, `search`).
- Changing a filter or the search returns to page 1.

### TK-04 — Pagination

`GET /records` returns a paginated envelope, not an array:

```json
{ "total": 100, "page": 1, "limit": 2, "data": [ ... ] }
```

The list uses `page` and `limit` with a page size of **20** (the API default), with previous/next controls and the total visible.

### TK-05 — Value translation

Labels are taken from the briefing. Raw API values are never shown.

| Field | API value | UI label |
| --- | --- | --- |
| `status` | `received` | Recibida |
| `status` | `in_progress` | En proceso |
| `status` | `selected` | Seleccionada |
| `status` | `discarded` | Descartada |
| `stage` | `pending` | Pendiente de revisión |
| `stage` | `review` | En revisión |
| `stage` | `personal_interview` | Entrevista personal |
| `stage` | `technical_interview` | Entrevista técnica |
| `stage` | `offer_presented` | Oferta presentada |

This mapping lives in a single module (`types/labels.ts`) used by all components.

### TK-06 — Create and edit in a modal

Creating and editing are done in a **modal** (`Modal`), not on dedicated pages:

- **Create:** opened from the "Nueva candidatura" button in the list. See RF-06.
- **Edit:** opened from the "Editar" button in the detail. See RF-07.

The modal does not change the URL. Closing it without saving discards the changes, with confirmation if data has been entered. While open, focus is trapped inside the modal, it closes with Escape, and focus returns to the button that opened it. While a submit is in progress, closing (Escape, the × button, and Cancel) is blocked.

### TK-07 — Operation feedback

Each write operation (POST, PUT, PATCH, DELETE) shows its result: a success message that stays until the next action, or an error message that stays until the user closes it or retries. 422 errors are shown next to the corresponding field when possible.

### TK-08 — Visual identity (TrackFlow backoffice)

The interface replicates the visual language of the backoffice (`uis/backoffice/index.html`), which is the layout reference, and uses the palette of the Flip7 design system in `uis/flip7-2-DESIGN.md`, whose colors match those of the backoffice.

- **Layout**: fixed sidebar on desktop (`w-72`, background `bg-white/85`, "TF" logo and "TRACKFLOW P&T"), and a main column with a sticky header (`bg-white/80 backdrop-blur-xl`), centered content (max 1440px), and a footer. On mobile, navigation opens from a ☰ button in the header.
- **Tokens** (`app/globals.css`, `@theme` block): `ink #153B3A`, `teal #2BA8A2`, `teal-dark #1E8C86`, `mist #E8F6F5`, `gold #FFD23F`, `cream #FFF8E7`, `coral #EF6C4A`, `paper #F5F8F7`. Shadows `soft` and `lift`.
- **Typography**: Space Grotesk for headings and DM Sans for body text, loaded with `next/font/google`, as in the backoffice.
- **Language**: `lang="es"`. The interface does not show the default Next.js template.
- **Style**: rounded pills and cards, `ink/10` borders, badges with a status dot, and the active navigation state in gold with an offset shadow. Primary action buttons will use the colored shadows of the Flip7 system (`shadow-teal-glow`, `shadow-accent-glow`) when implemented in the forms phase.

## 4. Data model (TypeScript types)

Types are defined in `types/records.ts` based on the OpenAPI, with the particularities observed in real responses.

```ts
export type RecordStatus = "received" | "in_progress" | "selected" | "discarded";

export type RecordStage =
  | "pending"
  | "review"
  | "personal_interview"
  | "technical_interview"
  | "offer_presented";

export interface Note {
  id: string;
  record_id: string;
  content: string;
  created_at: string; // ISO 8601
}

export interface RecordOut {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  position: string;
  linkedin_url: string | null;
  cv_url: string | null;
  status: RecordStatus;
  stage: RecordStage;
  experience_years: number;
  applied_at: string; // ISO 8601
  updated_at: string; // ISO 8601
  notes_count: number;
}

export interface RecordCreate {
  full_name: string;
  email: string;
  phone: string;
  position: string;
  linkedin_url?: string | null;
  cv_url?: string | null;
  experience_years: number;
}

export interface RecordPatch {
  status?: RecordStatus;
  stage?: RecordStage;
}

export interface RecordsPage {
  total: number;
  page: number;
  limit: number;
  data: RecordOut[];
}

export interface NoteCreate {
  content: string;
}

export interface ApiValidationError {
  detail: { loc: (string | number)[]; msg: string; type: string }[];
}
```

Notes on the API:

- `status` and `stage` are typed as literal unions. The OpenAPI declares them as `string`, but the documentation lists exactly these values.
- The OpenAPI does not define the response schema of `GET /records` or `/notes`. The types are based on the observed response. Items from `GET /records` also include a `notes` array that the interface does **not** use: the detail loads its notes with `GET /records/:id/notes`.
- `RecordCreate` requires `full_name`, `email`, `phone`, `position`, and `experience_years`. `linkedin_url` and `cv_url` are optional and accept `null`.

## 5. Folder structure

The structure generated by `create-next-app` is kept and the following is added:

```text
uis/talent-pipeline-tracker/
├── app/
│   ├── layout.tsx                    # Common layout: sidebar, header, content, and footer (TK-08)
│   ├── page.tsx                      # Application list (/)
│   ├── candidates/[id]/
│   │   ├── page.tsx                  # Application detail (/candidates/[id])
│   │   └── not-found.tsx             # Application not found
├── components/                       # Components (§6)
│   ├── layout/                       # Sidebar, header, footer, logo, and navigation
├── hooks/                            # Data and asynchronous state hooks (§7)
├── services/
│   ├── config.ts                     # API base URL
│   ├── http.ts                       # Common fetch client and error normalization
│   └── records.ts                    # Functions per endpoint (records and notes)
├── types/
│   ├── records.ts                    # API types (§4)
│   └── labels.ts                     # Status and stage labels (TK-05)
├── README.es.md / README.md
└── SPEC.es.md / SPEC.md
```

The pages in `app/` only compose components and hooks; data logic does not live in them.

## 6. Components

| Component | Location | Function |
| --- | --- | --- |
| `AppHeader` | `components/layout/` | Sticky header with the "People & Talent" section, the page title based on the route, and the "Demo" label. On mobile it includes the expandable navigation menu. |
| `Sidebar` | `components/layout/` | Fixed sidebar on desktop with the logo, the navigation (active item based on the route), and the People & Talent context card. |
| `AppFooter` | `components/layout/` | Footer with the tool name and the demonstration-data warning. |
| `Logo` | `components/layout/` | "TF" and "TRACKFLOW P&T" logo, links to the list. Used by `Sidebar`. |
| `CandidateList` | `components/candidates/` | Composes the `/` list: filters, loading/error/empty states, table, and pagination. The only consumer of `useCandidates`. |
| `CandidateDetail` | `components/candidates/` | Shows the full candidate record (RF-03) with a back link that keeps filters and page. Calls `notFound()` on a 404. |
| `StatusStageControls` | `components/candidates/` | Status and stage selectors that send a PATCH on change and show saving, success, or error feedback (RF-04). |
| `NotesPanel` | `components/candidates/` | Internal notes of the candidate: list with loading, error, and empty states, add form with validation and feedback (RF-05). |
| `NoteItem` | `components/candidates/` | One note with its date and inline-confirmed delete (RF-05). |
| `CandidateTable` | `components/candidates/` | List table with name, position, status, and stage. Each row links to the detail. |
| `CandidateFilters` | `components/candidates/` | Status and stage selectors, and search field. They write to the URL (TK-03). |
| `Pagination` | `components/ui/` | Previous/next controls and the "X–Y de Z" text. |
| `StatusBadge` | `components/candidates/` | Shows a status with its label and color. |
| `StageBadge` | `components/candidates/` | Shows a stage with its label. |
| `CandidateDetail` | `components/candidates/` | Shows all application fields: name, email, phone, position, LinkedIn, CV, years of experience, status, stage, and application date. Includes the "Editar" button. |
| `StatusStageControls` | `components/candidates/` | Selectors to change status and stage from the detail. They send PATCH on change and show feedback. |
| `Modal` | `components/ui/` | Accessible dialog: focus trap, closes with Escape, focus returned on open. Used by create and edit. |
| `CandidateForm` | `components/candidates/` | Shared create and edit form: validates required fields, submits, and shows errors. |
| `CreateCandidateModal` | `components/candidates/` | Modal with `CandidateForm` in create mode. On create, it closes and refreshes the list. |
| `EditCandidateModal` | `components/candidates/` | Modal with `CandidateForm` in edit mode, preloaded with the current data. On save, it closes and updates the detail. |
| `FieldError` | `components/ui/` | Error message associated with a field. |
| `Feedback` | `components/ui/` | Success or error banner after an operation. The success message stays until the next action. |
| `LoadingState` | `components/ui/` | Accessible loading indicator (`role="status"`). |
| `ErrorState` | `components/ui/` | Loading error message with a "Reintentar" button. |
| `EmptyState` | `components/ui/` | Message when there are no applications with the applied filters. |

## 7. Hooks

Each hook encapsulates one data operation and exposes `data`, `status` (`"loading" | "success" | "error"`), `error`, and, where applicable, the write functions. No state is lifted to a global context or passed through several layers of props.

| Hook | Function |
| --- | --- |
| `useCandidates()` | Reads `status`, `stage`, `search`, and `page` from the URL and fetches the list. Exposes `reload`. |
| `useCandidate(id)` | Fetches one candidate by ID (GET `/records/:id`). Exposes `reload` and `updateRecord`, which reflects PATCH results without a page reload. |
| `useNotes(recordId)` | Lists the notes (GET `/records/:id/notes`). `add` and `remove` update the list locally after the POST and DELETE responses. |
| `useFormState(initial)` | Manages form values, per-field validation errors, and the general form error. Used by `CandidateForm`. |

Creating has no dedicated hook: `CreateCandidateModal` calls `createRecord` (POST) and passes the record to the list, which reloads. Editing calls `updateRecord` (PUT) from `EditCandidateModal`, and `useCandidate` reflects the change without a page reload.

## 8. Functional requirements

### RF-01 — List (`/`)

- Fetches applications with `GET /records` using the URL parameters (TK-03, TK-04).
- Shows full name, position, status, and stage, with the labels from TK-05.
- Each row links to `/candidates/[id]` with `next/link`.
- Visible states: **loading** (`LoadingState`), **success** (table, or `EmptyState` if there are no results), and **error** (`ErrorState` with retry).
- "Nueva candidatura" button that opens `CreateCandidateModal`.

### RF-02 — Filters and search

- Status filter and stage filter: selectors with an "Todos" option (All) that removes the parameter.
- Search by name or email (`search` parameter), with a 300 ms delay.
- Changes are reflected in the URL without a full reload. When the page is reloaded, the list shows the same filtered result.

### RF-03 — Detail (`/candidates/[id]`)

- Fetches the application with `GET /records/:id` and shows all its fields.
- Link back to the list that keeps the active filters (TK-03), so the context is not lost.
- If the ID does not exist (404), shows `not-found` with a link back to the list.
- Visible states: loading, success, and error.

### RF-04 — Status and stage change

- `StatusStageControls` sends `PATCH /records/:id` with only the modified field (`status` or `stage`).
- While sending, the control is disabled and it indicates that it is saving.
- On response, the detail is updated with the API response and success or error feedback is shown.
- On failure, the selector returns to its previous value.

### RF-05 — Notes

- List with `GET /records/:id/notes`, with loading, success (including "Sin notas"), and error states.
- Create with `POST /records/:id/notes`. Content is required: empty strings or whitespace-only strings are not sent.
- Delete with `DELETE /records/:id/notes/:note_id`, after user confirmation.
- After each create or delete, the notes list and the notes counter in the detail are reloaded.
- Notes are shown only in the detail, never in the list (BRIEFING).

### RF-06 — Create in a modal

- From the list, "Nueva candidatura" opens `CreateCandidateModal` with an empty `CandidateForm`.
- Required fields: full name, email, phone, position, and years of experience. They are validated before sending: email with a valid format, and years of experience numeric and non-negative (decimals allowed, for example 2.5).
- LinkedIn and CV link are optional. If filled in, they must be valid URLs.
- Sends with `POST /records`. While sending, the button is disabled.
- Success: the modal closes, the list reloads, and a confirmation message appears with the name of the created application.
- API error: the modal stays open with the message. If it is a 422, each error is associated with its field. Entered data is not lost.

### RF-07 — Edit in a modal

- From the detail, "Editar" opens `EditCandidateModal` preloaded with the data from `GET /records/:id`.
- Same validation as RF-06.
- Sends `PUT /records/:id` with the full object.
- Success: the modal closes and the detail shows the updated data with a confirmation message. There is no full reload.
- Error: the modal stays open with the message and the entered data.

### RF-08 — Asynchronous state

Every API call uses `async/await`. Every read operation has at least three visible states (loading, success, error). Write operations show "Guardando…" while sending and feedback when finished. No operation fails without a message.

## 9. Pending decisions

None. Closed decisions: Next.js stack (TK-01), page size 20 (TK-04), create and edit in a modal (TK-06), and the backoffice visual identity (TK-08). `CONTEXT.es.md` and `CONTEXT.md` already reflect Next.js as an approved exception. The translation to `SPEC.md` has been done.

## 10. Out of scope

- Authentication and permission control.
- Deleting applications (`DELETE /records/:id`).
- Export, reports, or bulk import.
- Email notifications and automations.
- Internationalization: the interface is Spanish only.
- AI features.

## 11. Acceptance criteria

- [ ] The list shows name, position, status (label), and stage (label) of each application obtained from `GET /records`.
- [ ] The status and stage filters, and the search, change the URL and the list without reloading the page.
- [ ] Reloading a URL with filters shows the same filtered result.
- [ ] Pagination shows the total and allows navigating between pages.
- [ ] The detail loads by ID with `GET /records/:id` and shows all fields of the correct candidate.
- [ ] Status and stage can be changed from the detail with PATCH, and the interface reflects the change without reloading.
- [ ] Notes can be listed, added, and deleted from the detail, and the list is updated after each operation.
- [ ] An application is created with POST from a modal that validates required fields before sending.
- [ ] An application is edited with PUT from a modal that validates required fields before sending.
- [ ] The modal closes with Escape, traps focus while open, and returns focus to the button that opened it.
- [ ] Loading, success, and error are visible for all asynchronous operations, including writes.
- [ ] No raw API value (`in_progress`, `personal_interview`, etc.) appears in the interface.
- [ ] The API types are defined in `types/` and used in services, hooks, and components.
- [ ] No prop drilling: each hook manages its own state.
- [ ] The header, sidebar, and footer follow the visual identity in TK-08.
- [ ] `npm run build` and `npm run lint` pass without errors.

## 12. Quality and verification

- Validate each phase with `npm run lint` and `npm run build`, and with a manual check on the development server.
- Manually verify the §11 criteria against the real playground API. Write tests create or modify real playground data, so use identifiable test applications and delete the notes created when finished.
- Check error behavior with a nonexistent ID and with the network disabled.
- No automated tests are added unless explicitly requested (see `AGENTS.md`).

## 13. Phased work plan

Each phase is implemented separately. When a phase is finished, it is validated, reported, and approval is awaited before moving to the next one.

| Phase | Goal | Depends on | Deliverables | Validation |
| --- | --- | --- | --- | --- |
| **F0 — Documentation base** | SPEC approved and translated. | — | `SPEC.es.md`, `SPEC.md`, synchronized `CONTEXT`. | Link review. |
| **F1 — Data layer** | Types and API access, without UI. | F0 | `types/records.ts`, `types/labels.ts`, `services/config.ts`, `services/http.ts`, `services/records.ts`. Normalized errors (TK-02). | `npm run lint`, `npm run build`. |
| **F2 — List** | RF-01, RF-02, and RF-08 on the `/` page. | F1 | `useCandidates`, `CandidateTable`, `CandidateFilters`, `Pagination`, `StatusBadge`, `StageBadge`, `LoadingState`, `ErrorState`, `EmptyState`, `app/page.tsx`. Filters and search in the URL (TK-03). | Lint and build. Manual check: filters, search, reload with filters, pagination, error with the network disabled. |
| **F3 — Detail and status/stage change** | RF-03 and RF-04. | F1 | `useCandidate`, `CandidateDetail`, `StatusStageControls`, `app/candidates/[id]/page.tsx`, `not-found.tsx`. Back link that keeps the filters. | Lint and build. Manual check: valid ID, nonexistent ID (404), status and stage PATCH. |
| **F4 — Notes** | RF-05. | F3 | `useNotes`, `NotesPanel`, `NoteItem`. Create, delete with confirmation, and local update of the list and counter. | Lint and build. Manual check on the playground with test notes, which are deleted when finished. |
| **F5 — Create and edit modals** | RF-06, RF-07, and the "Nueva candidatura" and "Editar" buttons (TK-06). | F2, F3 | `Modal`, `FieldError`, `Feedback`, `CandidateForm`, `useFormState`, `CreateCandidateModal`, `EditCandidateModal`. Buttons in the list and the detail. | Lint and build. Manual check: field validation, per-field 422, Escape, focus trapped and returned, success and error. |
| **F6 — Closing** | Review all of §11 and synchronize documentation. | F2–F5 | Project README (usage and requirements), SPEC and its translation if they change. | Final lint and build. Full §11 walkthrough against the API. |

Order and dependencies: F1 is the base of everything. F2 and F3 can be done in either order. F4 needs the detail from F3. F5 needs the list (F2) and the detail (F3).
