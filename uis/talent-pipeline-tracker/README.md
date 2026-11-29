# Talent Pipeline Tracker

TrackFlow web application initialized with Next.js, TypeScript, Tailwind CSS and ESLint, using the App Router.

Spanish version (primary): [README.es.md](./README.es.md)

## Stack

- Next.js 16 (App Router)
- React 19
- TypeScript 5
- Tailwind CSS 4
- ESLint (`eslint-config-next` configuration)

## Requirements

- Node.js 20.9 or later (22 LTS recommended)
- npm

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

- `app/`: application routes and layout (App Router).
- `public/`: static assets.
- `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`: project configuration.

## Status

Freshly initialized project using the default `create-next-app` template. It does not yet contain talent-pipeline-specific functionality.
