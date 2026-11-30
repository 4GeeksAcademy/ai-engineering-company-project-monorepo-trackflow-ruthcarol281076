# Talent Pipeline Tracker

TrackFlow internal tool for the People & Talent team. It shows the candidate pipeline, filters it by status, stage and text, shows each candidate's detail, updates status and stage, manages internal notes, and creates or edits candidates. It consumes the 4Geeks tracker REST API.

Spanish version (primary): [README.es.md](./README.es.md)

Reference documentation:

- [SPEC.md](./SPEC.md): functional and technical specification (acceptance criteria in §11).
- [PLAN.md](./PLAN.md): phased work plan.
- [PRUEBAS.md](./PRUEBAS.md): automated and manual test log.

## Stack

- Next.js 16 (App Router)
- React 19
- TypeScript 5
- Tailwind CSS 4
- ESLint (`eslint-config-next` configuration)

## Requirements

- Node.js 20.9 or later (22 LTS recommended)
- npm

## Environment variables

Create a `.env.local` file in this folder (it is not versioned) with the API base URL:

```bash
NEXT_PUBLIC_API_URL=https://playground.4geeks.com/tracker/api/v1
```

If the variable is missing, the app throws an explicit error when loading its configuration.

## Getting started

```bash
cd uis/talent-pipeline-tracker
npm install
npm run dev
```

The app is available at [http://localhost:3000](http://localhost:3000).

## Scripts

| Command         | Description                   |
| --------------- | ----------------------------- |
| `npm run dev`   | Development server            |
| `npm run build` | Production build              |
| `npm run start` | Serves the production build   |
| `npm run lint`  | Runs ESLint                   |

## Structure

- `app/`: application routes and layout (App Router). `page.tsx` is the list and `candidates/[id]/` is the detail.
- `components/layout/`: header, sidebar, footer and navigation, with the TrackFlow visual identity.
- `components/candidates/`: list, filters, detail, notes, forms and candidate modals.
- `components/ui/`: reusable parts (modal, pagination, loading, error and empty states, feedback).
- `hooks/`: state and data access for each view (`useCandidates`, `useCandidate`, `useNotes`, `useFormState`, `useListParams`).
- `services/`: configuration, HTTP client (`http.ts`), API calls (`records.ts`) and form validation (`candidateForm.ts`).
- `types/`: API data types (`records.ts`) and Spanish labels for statuses and stages (`labels.ts`).
- `public/`: static assets.
- `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`: project configuration.

## Status

Full version according to the [SPEC](./SPEC.md): list with filters, search and pagination; detail with status and stage updates; internal notes; and create and edit in modals. Feature and §11 criteria validation is recorded in [PRUEBAS.md](./PRUEBAS.md).
