# Talent Pipeline Tracker

Herramienta interna de TrackFlow para el equipo de People & Talent. Permite ver el pipeline de candidaturas, filtrarlo por estado, etapa y texto, consultar el detalle de cada candidatura, cambiar su estado y etapa, gestionar notas internas y registrar o editar candidaturas. Consume la API REST del tracker de 4Geeks.

Versión en inglés: [README.md](./README.md)

Documentación de referencia:

- [SPEC.es.md](./SPEC.es.md): especificación funcional y técnica (criterios de aceptación en §11).
- [PLAN.es.md](./PLAN.es.md): plan de trabajo por fases.
- [PRUEBAS.es.md](./PRUEBAS.es.md): registro de pruebas automatizadas y manuales.

## Stack

- Next.js 16 (App Router)
- React 19
- TypeScript 5
- Tailwind CSS 4
- ESLint (configuración de `eslint-config-next`)

## Requisitos

- Node.js 20.9 o superior (recomendado: 22 LTS)
- npm

## Variables de entorno

Crea el archivo `.env.local` en esta carpeta (no se versiona) con la URL base de la API:

```bash
NEXT_PUBLIC_API_URL=https://playground.4geeks.com/tracker/api/v1
```

Si la variable no existe, la aplicación lanza un error explícito al cargar la configuración.

## Puesta en marcha

```bash
cd uis/talent-pipeline-tracker
npm install
npm run dev
```

La aplicación queda disponible en [http://localhost:3000](http://localhost:3000).

## Scripts

| Comando         | Descripción                              |
| --------------- | ---------------------------------------- |
| `npm run dev`   | Servidor de desarrollo                   |
| `npm run build` | Build de producción                      |
| `npm run start` | Sirve el build de producción             |
| `npm run lint`  | Ejecuta ESLint                           |

## Estructura

- `app/`: rutas y layout de la aplicación (App Router). `page.tsx` es el listado y `candidates/[id]/` el detalle.
- `components/layout/`: cabecera, barra lateral, pie y navegación, con la identidad visual de TrackFlow.
- `components/candidates/`: listado, filtros, detalle, notas, formularios y modales de candidaturas.
- `components/ui/`: piezas reutilizables (modal, paginación, estados de carga, error y vacío, feedback).
- `hooks/`: estado y acceso a datos de cada vista (`useCandidates`, `useCandidate`, `useNotes`, `useFormState`, `useListParams`).
- `services/`: configuración, cliente HTTP (`http.ts`), llamadas a la API (`records.ts`) y validación de formularios (`candidateForm.ts`).
- `types/`: tipos de los datos de la API (`records.ts`) y etiquetas en español de estados y etapas (`labels.ts`).
- `public/`: archivos estáticos.
- `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`: configuración del proyecto.

## Estado

Versión completa según la [SPEC](./SPEC.es.md): listado con filtros, búsqueda y paginación; detalle con cambio de estado y etapa; notas internas; y alta y edición en modales. La validación de las funcionalidades y los criterios de §11 se registra en [PRUEBAS.es.md](./PRUEBAS.es.md).
