# `uis` folder

This folder contains **all projects with a user interface** for the cross-functional AI Engineering company project — for example: a public website, admin dashboard frontend, ecommerce UI, customer portals, Streamlit/Gradio app or other frontend-only tools.

The main projects stored here are:

- **`website`** — the company's public-facing web presence.
- **`backoffice`** — the internal admin application. This is the ideal place to develop multiple solutions within a single project: authentication, people management, operations management, internal communication, and other back-office capabilities.
- **`talent-pipeline-tracker`** — the internal People & Talent application to track job candidates against the 4Geeks tracker API (Next.js, TypeScript).

Organize `uis/` by **different concerns** — each subfolder covers a distinct area of the company (for example, public web vs internal operations) and includes its own technical and functional documentation.

- **Main purpose**: to centralize in a single place all frontend applications that support the company's use cases.
- **Recommendation**: document in this file (or in sub-READMEs) the applications you add, their objective, the technology used, and how to run them.

## Start the applications

The website and the backoffice are independent static applications. Run them from their own folders using different ports:

```bash
# Public corporate website
cd uis/website
python3 -m http.server 8080
# http://localhost:8080

# Internal backoffice, in another terminal
cd uis/backoffice
python3 -m http.server 8081
# http://localhost:8081

# Talent Pipeline Tracker, in another terminal (Next.js; needs .env.local with NEXT_PUBLIC_API_URL)
cd uis/talent-pipeline-tracker
npm install
npm run dev
# http://localhost:3000
```

You can also use `npx serve .` inside either static application folder. See each application's README for details:

- [`website/README.md`](./website/README.md)
- [`backoffice/README.md`](./backoffice/README.md)
- [`talent-pipeline-tracker/README.md`](./talent-pipeline-tracker/README.md)

Besides the dashboard, the backoffice includes `test-utils.html` (manual tests of [`../src/`](../src/README.md) with `bulk*` data). Open it at `http://localhost:8081/test-utils.html`.


> _Estas instrucciones también están disponibles en [español](./README.es.md)._
