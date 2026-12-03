# TrackFlow Backoffice

Initial internal application for monitoring TrackFlow operations. This first version is a static skeleton: it has its own backoffice layout, separate from the public website, and prepares spaces for inventory, shipments, incidents, and operational activity.

## Included

- Entry route at `/` with an operations-focused welcome view.
- Dedicated backoffice navigation, independent from `uis/website/`.
- Metric cards and a warehouse table with sample data taken from `CONTEXT.md`.
- Empty states for shipments and the activity timeline, with no API or persistence yet.
- Responsive layout for desktop and mobile.
- Tailwind CSS via CDN and local CSS styles for variables, animations, and states.

## Run locally

From this folder:

```bash
cd uis/backoffice
python3 -m http.server 8081
```

Open `http://localhost:8081` in your browser. Port `8080` is reserved for the corporate website.
## Manual test page

`test-utils.html` lets you run the utilities in [`src/`](../../src/README.md) manually (filter, search, sort, reports, validation, and inventory transfers) with the `bulk*` data from `src/tests/fixtures/sampleData.ts`. Transfers are kept in memory and are lost on page reload. It requires internet access for Tailwind CSS via CDN. The CDN production console warning is accepted. Specification: [`SPEC.md`](./SPEC.md). Plan: [`PLAN.md`](./PLAN.md).

The `js/` modules are generated output. After changing `src/`, regenerate them with:

```bash
cd src
npm run build:browser
```

Then open `http://localhost:8081/test-utils.html`.
## Next steps

- Connect an API under `services/` for inventory and shipments.
- Replace sample data with typed API responses.
- Add authentication and authorization by area or client.
- Add accessibility and responsive behavior tests.

The data displayed in this version is demonstrative and does not represent real operational data.
