# Test log — Talent Pipeline Tracker (TrackFlow)

Frontend test log for People & Talent. It includes the automated tests (project commands) and the manual tests run in the browser. Do not mark a check as passed based only on code inspection.

## How to run

From `uis/talent-pipeline-tracker`:

```bash
npm install
npm run dev
```

Open `http://localhost:3000/` (or the development URL). The `NEXT_PUBLIC_API_URL` variable must be in `.env.local` and point to the playground API.

For the automated tests:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Session log

- Date: 30/11/2026.
- Tester: ruthcarol281076.
- Browser and version: Google Chrome 157.0.8103.40 (Official Build) (64-bit).
- Operating system/device: Windows 11 Pro 25H2; DESKTOP-HS0JD35, Intel(R) Core(TM) i5-1035G1 CPU @ 1.00GHz (1.19 GHz), 16.0 GB RAM (15.8 GB usable).
- URL used (public development URL): `https://fluffy-halibut-vq5wvjrrxrqcpjj-3000.app.github.dev/`.
- Environment: Node 22, Next.js 16.4.6, React 19.3.0, TypeScript and the playground API.
- Overall result: automated tests passed and manual tests for F2 to F6 approved, including the §11 walkthrough and the visual check (section 6). Automated interface tests (end-to-end) remain pending because they are not implemented.

**Result criteria:** mark each case as `☐ Pending`, `☐ Passed`, `☐ Failed` or `☐ Not applicable`. In each section's table, note what actually happened. Do not use real personal data.

---

## 1. Automated tests — A-01 to A-03

1.1- [ `☐ Passed` ] `npm run lint`: ESLint over all code, with the Next.js and React Hooks rules, no errors.
1.2- [ `☐ Passed` ] `npx tsc --noEmit`: TypeScript type check of the whole project, no errors.
1.3- [ `☐ Passed` ] `npm run build`: production build and route generation for `/`, `/candidates/[id]` and `/_not-found`.

**Result/evidence:**

| Command | Result | Evidence or issue |
|---|---|---|
| `npm run lint` | | No errors |
| `npx tsc --noEmit` | | No errors |
| `npm run build` | | Compiled and routes generated |

## 2. Candidate list (`/`) — RF-01 to RF-04

2.1- [ `☐ Passed` ] `/` shows name, position, status and stage of each application.
2.2- [ `☐ Passed` ] Pagination loads the records for the requested page.
2.3- [ `☐ Passed` ] Filtering by status changes the URL to query parameters and filters without reloading the page.
2.4- [ `☐ Passed` ] Filtering by stage changes the URL to query parameters and filters without reloading the page.
2.5- [ `☐ Passed` ] Searching by name or email filters without reloading the page.
2.6- [ `☐ Passed` ] Reloading the browser with active filters keeps filters and page from the URL.
2.7- [ `☐ Passed` ] The return link from the detail keeps filters and page.
2.8- [ `☐ Passed` ] The success notice after a create disappears when the filter or page changes.

**Result/evidence:**

| Case | Result | Evidence or issue |
|---|---|---|
| Rendering and pagination | Passed | Name, position, status and stage in Spanish; total and pagination correct. |
| Status and stage filters | Passed | Filters change the URL and the list without reloading. |
| Search by name or email | Passed | Search by name and by email confirmed (M-05). |
| Reload and return from detail | Passed | Filters and page are kept. |
| Notice after create | Passed | The notice disappears when the filter or page changes. |

## 3. Candidate detail (`/candidates/[id]`) — RF-02, RF-03

3.1- [ `☐ Passed` ] The detail shows name, email, phone, position, LinkedIn, CV, years of experience, status, stage and application date.
3.2- [ `☐ Passed` ] A non-existent ID shows the "Candidatura no encontrada" page.
3.3- [ `☐ Passed` ] Changing status and stage from the detail shows save feedback (success or error) and updates the data.
3.4- [ `☐ Passed` ] The candidate notice disappears after a status or stage PATCH.

**Result/evidence:**

| Case | Result | Evidence or issue |
|---|---|---|
| Full data | Passed | Fields of the correct candidate for the ID. |
| Non-existent ID | Passed | Shows "Candidatura no encontrada". |
| Status and stage change | Passed | Save feedback and updated data. |
| Notice after PATCH | Passed | The notice disappears after the PATCH. |

## 4. Internal notes — RF-05

4.1- [ `☐ Passed` ] Adding a note shows it at the top and increases the counter.
4.2- [ `☐ Passed` ] An empty note or one with only spaces shows the validation message and is not sent.
4.3- [ `☐ Passed` ] "Eliminar" followed by "Cancelar" keeps the note.
4.4- [ `☐ Passed` ] "Eliminar" followed by "Sí, eliminar" removes the note and decreases the counter.
4.5- [ `☐ Passed` ] Adding or deleting a note clears a visible notice.

**Result/evidence:**

| Case | Result | Evidence or issue |
|---|---|---|
| Note add and counter | Passed | The note appears at the top and the counter increases. |
| Empty note validation | Passed | Validation message; not sent. |
| Delete with cancel and with confirmation | Passed | "Cancelar" keeps the note; "Sí, eliminar" removes it. |
| Notice after note | Passed | The notice disappears when a note is added or deleted. |

## 5. Create and edit in modal — RF-06, RF-07

5.1- [ `☐ Passed` ] Create with empty required fields shows per-field errors and does not send.
5.2- [ `☐ Passed` ] An email without a valid format shows the validation message.
5.3- [ `☐ Passed` ] Text in years of experience shows the validation message.
5.4- [ `☐ Passed` ] A malformed URL in LinkedIn or CV shows the validation message.
5.5- [ `☐ Passed` ] A successful create closes the modal, shows the new candidate in the list and shows the notice.
5.6- [ `☐ Passed` ] "Editar" opens the form pre-filled with the current data.
5.7- [ `☐ Passed` ] A successful edit reflects the changes in the detail and shows "Candidatura actualizada.".
5.8- [ `☐ Passed` ] Escape closes the modal and returns focus to the button that opened it; focus stays inside the modal while it is open.
5.9- [ `☐ Passed` ] With the network on Slow 3G (DevTools, Network tab), Escape and × do not close the modal while a submit is in progress; the × is disabled. When the request finishes, the modal closes.
5.10- [ `☐ Passed` ] Years of experience accept decimals, for example `2.5`.

**Result/evidence:**

| Case | Result | Evidence or issue |
|---|---|---|
| Create validation | Passed | Required fields, email, years of experience and URL validated per field. |
| Successful create and notice | Passed | The list shows the new candidate with its notice. |
| Pre-filled and successful edit | Passed | Form pre-filled; changes shown in the detail and "Candidatura actualizada." notice. |
| Escape and focus | Passed | Escape closes; focus stays inside and returns to the button that opened the modal. |
| Close locked during submit | Passed | Checked with Slow 3G: Escape and × do not close until the request finishes. |
| Decimal years | Passed | `2.5` accepted. |

## 6. Walkthrough of §11 and visual check — criteria 11 to 13

6.1- [ `☐ Passed` ] With DevTools on Slow 3G, each async operation shows its loading state; with the network off, an action shows a clear error.
6.2- [ `☐ Passed` ] No raw API value (`in_progress`, `personal_interview`, etc.) appears in the interface.
6.3- [ `☐ Passed` ] The header, sidebar and footer are visually equivalent to the backoffice (reference: `uis/flip7-2-DESIGN.md`).
6.4- [ `☐ Passed` ] At a window width of about 390 px, the sidebar behaves the same as in the backoffice.

**Result/evidence:**

| Case | Result | Evidence or issue |
|---|---|---|
| Loading and error states | Passed | Loading visible with Slow 3G; error visible with the network off. |
| Raw API values | Passed | Only Spanish labels are shown. |
| Header, sidebar and footer | Passed | Logo, height, colors, typography, active navigation and footer match the backoffice. |
| Responsive | Passed | Same sidebar behavior at 390 px. |

## Issues found

- No open issues in the current log. Issues from F2 to F5 were fixed during implementation and validated in the browser.

## Session summary

- Automated tests: lint, typecheck and build passed (A-01 to A-03).
- Manual tests: list, detail, notes, and create and edit in modal approved based on the tester's validation; §11 walkthrough and visual check (section 6) approved.
- Pending: automated interface tests (end-to-end and unit), not implemented. They will be added only if requested.
